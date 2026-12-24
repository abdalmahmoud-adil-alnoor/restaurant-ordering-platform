"""Business logic: pricing, orders, kitchen flow, reservations, analytics.

Developed by Abdalmahmoud Adil Alnoor Suliman.
"""
import json
from collections import Counter, defaultdict
from datetime import datetime, timedelta

from .auth import hash_password, new_token, verify_password

ORDER_TYPES = ("delivery", "pickup", "dine-in")
PAYMENTS = ("card", "apple-pay", "cash")
# Valid forward transitions. Cancellation is allowed before ready.
TRANSITIONS = {
    "received": {"confirmed", "cancelled"},
    "confirmed": {"preparing", "cancelled"},
    "preparing": {"ready", "cancelled"},
    "ready": {"on-the-way", "delivered", "completed"},
    "on-the-way": {"delivered"},
    "delivered": set(),
    "completed": set(),
    "cancelled": set(),
}
DELIVERY_FEE = 15.0
FREE_DELIVERY_OVER = 150.0
VAT_RATE = 0.15  # included in menu prices
POINTS_PER_10_SAR = 1
POINT_VALUE_SAR = 0.10  # 100 points = 10 SAR


class ServiceError(Exception):
    def __init__(self, message, status=400):
        super().__init__(message)
        self.status = status


def rows(cursor):
    return [dict(r) for r in cursor.fetchall()]


def public_user(user):
    return {k: user[k] for k in ("id", "name", "email", "phone", "role", "loyalty_points")}


# ---------------------------------------------------------------- auth
def register(conn, name, email, password, phone=""):
    name, email = (name or "").strip(), (email or "").strip().lower()
    if len(name) < 2 or "@" not in email or len(password or "") < 6:
        raise ServiceError("Name, a valid email and a password of 6 plus characters are required")
    if conn.execute("SELECT id FROM users WHERE email=?", (email,)).fetchone():
        raise ServiceError("An account with this email already exists", 409)
    digest, salt = hash_password(password)
    cur = conn.execute(
        "INSERT INTO users(name,email,phone,password_hash,salt,role,loyalty_points,created_at) VALUES(?,?,?,?,?,'customer',50,?)",
        (name, email, phone, digest, salt, datetime.now().isoformat()))
    conn.commit()
    return login(conn, email, password)


def login(conn, email, password):
    user = conn.execute("SELECT * FROM users WHERE email=?", ((email or "").strip().lower(),)).fetchone()
    if not user or not verify_password(password or "", user["password_hash"], user["salt"]):
        raise ServiceError("Invalid email or password", 401)
    token = new_token()
    conn.execute("INSERT INTO sessions(token,user_id,created_at) VALUES(?,?,?)",
                 (token, user["id"], datetime.now().isoformat()))
    conn.commit()
    return {"token": token, "user": public_user(dict(user))}


def user_for_token(conn, token):
    if not token:
        return None
    row = conn.execute(
        "SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=?", (token,)).fetchone()
    return dict(row) if row else None


def logout(conn, token):
    conn.execute("DELETE FROM sessions WHERE token=?", (token,))
    conn.commit()


def require_role(user, *roles):
    if not user:
        raise ServiceError("Sign in required", 401)
    if roles and user["role"] not in roles:
        raise ServiceError("Your role cannot perform this action", 403)


# ---------------------------------------------------------------- menu
def list_categories(conn):
    return rows(conn.execute("SELECT * FROM categories ORDER BY sort"))


def list_menu(conn, category=None, query="", vegetarian=False, sort="popular", only_available=True):
    sql = ("SELECT m.*, c.slug AS category_slug, c.name_en AS category_en, c.name_ar AS category_ar "
           "FROM menu_items m JOIN categories c ON c.id=m.category_id WHERE 1=1")
    args = []
    if only_available:
        sql += " AND m.available=1"
    if category and category != "all":
        sql += " AND c.slug=?"
        args.append(category)
    if vegetarian:
        sql += " AND m.vegetarian=1"
    if query:
        sql += " AND (m.name_en LIKE ? OR m.name_ar LIKE ? OR m.desc_en LIKE ?)"
        args += [f"%{query}%"] * 3
    order = {"popular": "m.popular DESC, m.rating DESC", "price-low": "m.price ASC",
             "price-high": "m.price DESC", "rating": "m.rating DESC"}.get(sort, "m.popular DESC")
    items = rows(conn.execute(sql + f" ORDER BY {order}", args))
    for item in items:
        item["modifiers"] = rows(conn.execute(
            "SELECT * FROM modifiers WHERE item_id=? ORDER BY group_en, price", (item["id"],)))
    return items


def update_menu_item(conn, item_id, fields):
    allowed = {"price", "available", "popular", "name_en", "name_ar", "desc_en", "desc_ar"}
    updates = {k: v for k, v in fields.items() if k in allowed}
    if not updates:
        raise ServiceError("Nothing to update")
    if "price" in updates and float(updates["price"]) <= 0:
        raise ServiceError("Price must be positive")
    sql = ", ".join(f"{k}=?" for k in updates)
    cur = conn.execute(f"UPDATE menu_items SET {sql} WHERE id=?", (*updates.values(), item_id))
    if cur.rowcount == 0:
        raise ServiceError("Menu item not found", 404)
    conn.commit()
    return dict(conn.execute("SELECT * FROM menu_items WHERE id=?", (item_id,)).fetchone())


# ---------------------------------------------------------------- pricing
def validate_coupon(conn, code, subtotal):
    if not code:
        return None
    coupon = conn.execute("SELECT * FROM coupons WHERE code=? AND active=1", (code.strip().upper(),)).fetchone()
    if not coupon:
        raise ServiceError("Coupon code is not valid")
    coupon = dict(coupon)
    if coupon["expires"] and coupon["expires"] < datetime.now().date().isoformat():
        raise ServiceError("Coupon has expired")
    if subtotal < coupon["min_order"]:
        raise ServiceError(f"This coupon needs a minimum order of {coupon['min_order']:.0f} SAR")
    return coupon


def price_order(conn, lines, order_type, coupon_code="", loyalty_points=0, user=None):
    """lines: [{item_id, qty, modifier_ids}]. Returns priced breakdown."""
    if order_type not in ORDER_TYPES:
        raise ServiceError("Order type must be delivery, pickup or dine-in")
    if not lines:
        raise ServiceError("Your cart is empty")
    priced, subtotal = [], 0.0
    for line in lines:
        qty = int(line.get("qty", 1))
        if qty < 1 or qty > 50:
            raise ServiceError("Quantity must be between 1 and 50")
        item = conn.execute("SELECT * FROM menu_items WHERE id=?", (line.get("item_id"),)).fetchone()
        if not item or not item["available"]:
            raise ServiceError("A cart item is unavailable")
        mods, mod_total = [], 0.0
        for mid in line.get("modifier_ids") or []:
            mod = conn.execute("SELECT * FROM modifiers WHERE id=? AND item_id=?", (mid, item["id"])).fetchone()
            if not mod:
                raise ServiceError("A selected modifier is not valid for this item")
            mods.append({"id": mod["id"], "name_en": mod["name_en"], "name_ar": mod["name_ar"], "price": mod["price"]})
            mod_total += mod["price"]
        unit = round(item["price"] + mod_total, 2)
        line_total = round(unit * qty, 2)
        subtotal += line_total
        priced.append({"item_id": item["id"], "name_en": item["name_en"], "name_ar": item["name_ar"],
                       "qty": qty, "unit_price": unit, "modifiers": mods,
                       "line_total": line_total, "notes": line.get("notes", "")})
    subtotal = round(subtotal, 2)
    coupon = validate_coupon(conn, coupon_code, subtotal)
    discount = 0.0
    if coupon:
        discount = round(subtotal * coupon["percent"] / 100, 2) if coupon["percent"] else min(coupon["amount"], subtotal)
    delivery_fee = DELIVERY_FEE if order_type == "delivery" and (subtotal - discount) < FREE_DELIVERY_OVER else 0.0
    if coupon and coupon["code"] == "FREEDEL":
        delivery_fee = 0.0
    points_used, points_value = 0, 0.0
    if loyalty_points:
        if not user:
            raise ServiceError("Sign in to redeem loyalty points", 401)
        points_used = min(int(loyalty_points), user["loyalty_points"])
        max_value = round((subtotal - discount) * 0.20, 2)  # redeem at most 20 percent
        points_value = min(round(points_used * POINT_VALUE_SAR, 2), max_value)
        points_used = int(round(points_value / POINT_VALUE_SAR))
    total = round(max(subtotal - discount - points_value, 0) + delivery_fee, 2)
    return {"lines": priced, "subtotal": subtotal, "discount": round(discount + points_value, 2),
            "coupon_discount": discount, "points_value": points_value, "points_used": points_used,
            "delivery_fee": delivery_fee, "vat_included": round(total * VAT_RATE / (1 + VAT_RATE), 2),
            "total": total, "loyalty_earned": int(total // 10) * POINTS_PER_10_SAR,
            "free_delivery": delivery_fee == 0.0}


# ---------------------------------------------------------------- orders
def notify(conn, user_id, ten, tar, ben="", bar=""):
    if user_id:
        conn.execute("INSERT INTO notifications(user_id,title_en,title_ar,body_en,body_ar,created_at) VALUES(?,?,?,?,?,?)",
                     (user_id, ten, tar, ben, bar, datetime.now().isoformat()))


def create_order(conn, user, payload):
    require_role(user)
    order_type = payload.get("order_type", "delivery")
    if order_type == "delivery" and not (payload.get("address") or "").strip():
        raise ServiceError("A delivery address is required")
    if order_type == "dine-in" and not payload.get("table_number"):
        raise ServiceError("Choose a table for dine-in orders")
    if payload.get("payment", "card") not in PAYMENTS:
        raise ServiceError("Unsupported payment method")
    priced = price_order(conn, payload.get("items") or [], order_type,
                         payload.get("coupon_code", ""), payload.get("loyalty_points", 0), user)
    now = datetime.now().replace(microsecond=0)
    count = conn.execute("SELECT COUNT(*) c FROM orders").fetchone()["c"]
    code = f"ORD-{1001 + count}"
    eta = {"delivery": 40, "pickup": 20, "dine-in": 15}[order_type]
    cur = conn.execute(
        "INSERT INTO orders(code,user_id,customer_name,phone,order_type,table_number,address,status,payment,"
        "subtotal,discount,delivery_fee,vat_included,total,loyalty_earned,loyalty_used,coupon_code,notes,eta_minutes,created_at)"
        " VALUES(?,?,?,?,?,?,?,'received',?,?,?,?,?,?,?,?,?,?,?,?)",
        (code, user["id"], payload.get("name") or user["name"], payload.get("phone") or user["phone"],
         order_type, payload.get("table_number"), payload.get("address", ""), payload.get("payment", "card"),
         priced["subtotal"], priced["discount"], priced["delivery_fee"], priced["vat_included"],
         priced["total"], priced["loyalty_earned"], priced["points_used"],
         (payload.get("coupon_code") or "").upper(), payload.get("notes", ""), eta, now.isoformat()))
    order_id = cur.lastrowid
    for line in priced["lines"]:
        conn.execute("INSERT INTO order_items(order_id,item_id,name_en,name_ar,qty,unit_price,modifiers_json,line_total,notes)"
                     " VALUES(?,?,?,?,?,?,?,?,?)",
                     (order_id, line["item_id"], line["name_en"], line["name_ar"], line["qty"],
                      line["unit_price"], json.dumps(line["modifiers"], ensure_ascii=False),
                      line["line_total"], line["notes"]))
    conn.execute("INSERT INTO status_history(order_id,status,created_at) VALUES(?,?,?)",
                 (order_id, "received", now.isoformat()))
    conn.execute("UPDATE users SET loyalty_points=loyalty_points-?+? WHERE id=?",
                 (priced["points_used"], priced["loyalty_earned"], user["id"]))
    notify(conn, user["id"], "Order received", "تم استلام الطلب",
           f"Order {code} is with the kitchen. Estimated {eta} minutes.",
           f"الطلب {code} لدى المطبخ. الوقت المتوقع {eta} دقيقة.")
    conn.commit()
    return get_order(conn, order_id)


def get_order(conn, order_id):
    order = conn.execute("SELECT * FROM orders WHERE id=?", (order_id,)).fetchone()
    if not order:
        raise ServiceError("Order not found", 404)
    order = dict(order)
    order["items"] = rows(conn.execute("SELECT * FROM order_items WHERE order_id=?", (order_id,)))
    for item in order["items"]:
        item["modifiers"] = json.loads(item.pop("modifiers_json") or "[]")
    order["history"] = rows(conn.execute(
        "SELECT status, created_at FROM status_history WHERE order_id=? ORDER BY id", (order_id,)))
    return order


def list_orders(conn, user, scope="mine"):
    if scope == "all":
        require_role(user, "kitchen", "manager")
        ids = [r["id"] for r in conn.execute("SELECT id FROM orders ORDER BY id DESC LIMIT 200")]
    elif scope == "kitchen":
        require_role(user, "kitchen", "manager")
        ids = [r["id"] for r in conn.execute(
            "SELECT id FROM orders WHERE status IN ('received','confirmed','preparing','ready','on-the-way')"
            " ORDER BY created_at ASC")]
    else:
        require_role(user)
        ids = [r["id"] for r in conn.execute(
            "SELECT id FROM orders WHERE user_id=? ORDER BY id DESC LIMIT 100", (user["id"],))]
    return [get_order(conn, i) for i in ids]


def update_order_status(conn, user, order_id, new_status):
    order = conn.execute("SELECT * FROM orders WHERE id=?", (order_id,)).fetchone()
    if not order:
        raise ServiceError("Order not found", 404)
    if new_status == "cancelled" and user and user["role"] == "customer":
        if order["user_id"] != user["id"]:
            raise ServiceError("You can only cancel your own order", 403)
    else:
        require_role(user, "kitchen", "manager")
    if new_status not in TRANSITIONS.get(order["status"], set()):
        raise ServiceError(f"Cannot move an order from {order['status']} to {new_status}")
    if new_status == "on-the-way" and order["order_type"] != "delivery":
        raise ServiceError("Only delivery orders go on the way")
    conn.execute("UPDATE orders SET status=? WHERE id=?", (new_status, order_id))
    conn.execute("INSERT INTO status_history(order_id,status,created_at) VALUES(?,?,?)",
                 (order_id, new_status, datetime.now().isoformat()))
    labels = {"confirmed": ("Order confirmed", "تم تأكيد الطلب"),
              "preparing": ("Your food is being prepared", "يتم تحضير طعامك"),
              "ready": ("Order is ready", "الطلب جاهز"),
              "on-the-way": ("Order is on the way", "الطلب في الطريق"),
              "delivered": ("Order delivered", "تم توصيل الطلب"),
              "completed": ("Order completed", "اكتمل الطلب"),
              "cancelled": ("Order cancelled", "تم إلغاء الطلب")}
    if new_status in labels:
        ten, tar = labels[new_status]
        notify(conn, order["user_id"], ten, tar, f"Order {order['code']}", f"الطلب {order['code']}")
    conn.commit()
    return get_order(conn, order_id)


# ---------------------------------------------------------------- extras
def toggle_favorite(conn, user, item_id):
    require_role(user)
    if not conn.execute("SELECT id FROM menu_items WHERE id=?", (item_id,)).fetchone():
        raise ServiceError("Menu item not found", 404)
    existing = conn.execute("SELECT 1 FROM favorites WHERE user_id=? AND item_id=?",
                            (user["id"], item_id)).fetchone()
    if existing:
        conn.execute("DELETE FROM favorites WHERE user_id=? AND item_id=?", (user["id"], item_id))
        conn.commit()
        return {"item_id": item_id, "favorite": False}
    conn.execute("INSERT INTO favorites(user_id,item_id) VALUES(?,?)", (user["id"], item_id))
    conn.commit()
    return {"item_id": item_id, "favorite": True}


def list_favorites(conn, user):
    require_role(user)
    return [r["item_id"] for r in conn.execute("SELECT item_id FROM favorites WHERE user_id=?", (user["id"],))]


def create_reservation(conn, user, payload):
    name = (payload.get("name") or (user or {}).get("name") or "").strip()
    date, time = payload.get("date", ""), payload.get("time", "")
    guests = int(payload.get("guests", 2))
    if not name or not date or not time or guests < 1 or guests > 20:
        raise ServiceError("Name, date, time and 1 to 20 guests are required")
    try:
        when = datetime.strptime(f"{date} {time}", "%Y-%m-%d %H:%M")
    except ValueError:
        raise ServiceError("Date or time format is invalid")
    if when < datetime.now() - timedelta(hours=1):
        raise ServiceError("Reservation time is in the past")
    table = payload.get("table_number")
    if table:
        clash = conn.execute(
            "SELECT id FROM reservations WHERE table_number=? AND date=? AND time=? AND status='confirmed'",
            (table, date, time)).fetchone()
        if clash:
            raise ServiceError("That table is already reserved at this time", 409)
    cur = conn.execute(
        "INSERT INTO reservations(user_id,name,phone,date,time,guests,table_number,area_en,occasion,status,created_at)"
        " VALUES(?,?,?,?,?,?,?,?,?,'confirmed',?)",
        ((user or {}).get("id"), name, payload.get("phone", ""), date, time, guests, table,
         payload.get("area_en", ""), payload.get("occasion", ""), datetime.now().isoformat()))
    if user:
        notify(conn, user["id"], "Table reserved", "تم حجز الطاولة",
               f"{date} at {time} for {guests} guests.", f"{date} الساعة {time} لعدد {guests} ضيوف.")
    conn.commit()
    return dict(conn.execute("SELECT * FROM reservations WHERE id=?", (cur.lastrowid,)).fetchone())


def list_reservations(conn, user):
    require_role(user)
    if user["role"] == "manager":
        return rows(conn.execute("SELECT * FROM reservations ORDER BY date, time"))
    return rows(conn.execute("SELECT * FROM reservations WHERE user_id=? ORDER BY date, time", (user["id"],)))


def cancel_reservation(conn, user, reservation_id):
    require_role(user)
    row = conn.execute("SELECT * FROM reservations WHERE id=?", (reservation_id,)).fetchone()
    if not row:
        raise ServiceError("Reservation not found", 404)
    if user["role"] != "manager" and row["user_id"] != user["id"]:
        raise ServiceError("You can only cancel your own reservation", 403)
    conn.execute("UPDATE reservations SET status='cancelled' WHERE id=?", (reservation_id,))
    conn.commit()
    return {"id": reservation_id, "status": "cancelled"}


def add_review(conn, user, payload):
    require_role(user)
    rating = int(payload.get("rating", 0))
    item_id = payload.get("item_id")
    if rating < 1 or rating > 5 or not item_id:
        raise ServiceError("A dish and a rating from 1 to 5 are required")
    item = conn.execute("SELECT * FROM menu_items WHERE id=?", (item_id,)).fetchone()
    if not item:
        raise ServiceError("Menu item not found", 404)
    cur = conn.execute(
        "INSERT INTO reviews(user_id,item_id,order_id,author,rating,comment,created_at) VALUES(?,?,?,?,?,?,?)",
        (user["id"], item_id, payload.get("order_id"), user["name"], rating,
         (payload.get("comment") or "")[:500], datetime.now().isoformat()))
    new_count = item["reviews_count"] + 1
    new_rating = round((item["rating"] * item["reviews_count"] + rating) / new_count, 2)
    conn.execute("UPDATE menu_items SET rating=?, reviews_count=? WHERE id=?", (new_rating, new_count, item_id))
    conn.commit()
    return dict(conn.execute("SELECT * FROM reviews WHERE id=?", (cur.lastrowid,)).fetchone())


def list_reviews(conn, item_id=None):
    if item_id:
        return rows(conn.execute("SELECT * FROM reviews WHERE item_id=? ORDER BY id DESC LIMIT 50", (item_id,)))
    return rows(conn.execute("SELECT r.*, m.name_en, m.name_ar FROM reviews r JOIN menu_items m ON m.id=r.item_id"
                             " ORDER BY r.id DESC LIMIT 50"))


def list_notifications(conn, user):
    require_role(user)
    return rows(conn.execute("SELECT * FROM notifications WHERE user_id=? ORDER BY id DESC LIMIT 50", (user["id"],)))


def mark_notifications_read(conn, user):
    require_role(user)
    conn.execute("UPDATE notifications SET is_read=1 WHERE user_id=?", (user["id"],))
    conn.commit()
    return {"ok": True}


def list_coupons(conn):
    return rows(conn.execute("SELECT * FROM coupons WHERE active=1 ORDER BY id"))


def list_tables(conn):
    return rows(conn.execute("SELECT * FROM dining_tables ORDER BY number"))


# ---------------------------------------------------------------- analytics
def analytics(conn, user):
    require_role(user, "manager")
    orders = rows(conn.execute("SELECT * FROM orders WHERE status NOT IN ('cancelled')"))
    revenue = round(sum(o["total"] for o in orders), 2)
    by_day = defaultdict(float)
    by_hour = Counter()
    by_type = Counter()
    by_status = Counter()
    for o in orders:
        by_day[o["created_at"][:10]] += o["total"]
        by_hour[int(o["created_at"][11:13])] += 1
        by_type[o["order_type"]] += 1
        by_status[o["status"]] += 1
    top = rows(conn.execute(
        "SELECT oi.name_en, oi.name_ar, SUM(oi.qty) qty, ROUND(SUM(oi.line_total),2) revenue"
        " FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE o.status!='cancelled'"
        " GROUP BY oi.name_en ORDER BY qty DESC LIMIT 8"))
    by_category = rows(conn.execute(
        "SELECT c.name_en, c.name_ar, ROUND(SUM(oi.line_total),2) revenue, SUM(oi.qty) qty"
        " FROM order_items oi JOIN menu_items m ON m.id=oi.item_id"
        " JOIN categories c ON c.id=m.category_id GROUP BY c.id ORDER BY revenue DESC"))
    days = sorted(by_day)[-14:]
    return {
        "total_orders": len(orders),
        "revenue": revenue,
        "average_order": round(revenue / len(orders), 2) if orders else 0,
        "customers": conn.execute("SELECT COUNT(*) c FROM users WHERE role='customer'").fetchone()["c"],
        "menu_items": conn.execute("SELECT COUNT(*) c FROM menu_items").fetchone()["c"],
        "reservations": conn.execute("SELECT COUNT(*) c FROM reservations WHERE status='confirmed'").fetchone()["c"],
        "sales_by_day": [{"date": d, "revenue": round(by_day[d], 2)} for d in days],
        "peak_hours": [{"hour": h, "orders": by_hour.get(h, 0)} for h in range(10, 24)],
        "orders_by_type": dict(by_type),
        "orders_by_status": dict(by_status),
        "top_dishes": top,
        "sales_by_category": by_category,
        "vat_collected": round(sum(o["vat_included"] for o in orders), 2),
        "loyalty_issued": sum(o["loyalty_earned"] for o in orders),
    }
