"""SQLite storage and honest demo seed data.

All seeded names, orders and figures are demo data created for evaluation.
Prices are in Saudi Riyal (SAR) and include VAT.

Developed by Abdalmahmoud Adil Alnoor Suliman.
"""
import json
import os
import random
import sqlite3
from datetime import datetime, timedelta

from .auth import hash_password

SCHEMA = """
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
  phone TEXT DEFAULT '', password_hash TEXT NOT NULL, salt TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer', loyalty_points INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(
  token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS categories(
  id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL, sort INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS menu_items(
  id INTEGER PRIMARY KEY, category_id INTEGER NOT NULL REFERENCES categories(id),
  name_en TEXT NOT NULL, name_ar TEXT NOT NULL, desc_en TEXT DEFAULT '',
  desc_ar TEXT DEFAULT '', price REAL NOT NULL, old_price REAL,
  calories INTEGER DEFAULT 0, prep_minutes INTEGER DEFAULT 15,
  rating REAL DEFAULT 4.5, reviews_count INTEGER DEFAULT 0,
  spicy INTEGER DEFAULT 0, vegetarian INTEGER DEFAULT 0, popular INTEGER DEFAULT 0,
  available INTEGER DEFAULT 1, hue INTEGER DEFAULT 24, shape TEXT DEFAULT 'plate');
CREATE TABLE IF NOT EXISTS modifiers(
  id INTEGER PRIMARY KEY, item_id INTEGER NOT NULL REFERENCES menu_items(id),
  group_en TEXT NOT NULL, group_ar TEXT NOT NULL, name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL, price REAL NOT NULL DEFAULT 0, multi INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS favorites(
  user_id INTEGER NOT NULL, item_id INTEGER NOT NULL,
  PRIMARY KEY(user_id, item_id));
CREATE TABLE IF NOT EXISTS coupons(
  id INTEGER PRIMARY KEY, code TEXT UNIQUE NOT NULL, percent REAL DEFAULT 0,
  amount REAL DEFAULT 0, min_order REAL DEFAULT 0, active INTEGER DEFAULT 1,
  expires TEXT DEFAULT '', title_en TEXT DEFAULT '', title_ar TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS dining_tables(
  id INTEGER PRIMARY KEY, number INTEGER UNIQUE NOT NULL, seats INTEGER NOT NULL,
  area_en TEXT NOT NULL, area_ar TEXT NOT NULL, qr_code TEXT NOT NULL,
  status TEXT DEFAULT 'free');
CREATE TABLE IF NOT EXISTS orders(
  id INTEGER PRIMARY KEY, code TEXT UNIQUE NOT NULL, user_id INTEGER,
  customer_name TEXT NOT NULL, phone TEXT DEFAULT '',
  order_type TEXT NOT NULL, table_number INTEGER, address TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'received', payment TEXT DEFAULT 'card',
  subtotal REAL NOT NULL, discount REAL DEFAULT 0, delivery_fee REAL DEFAULT 0,
  vat_included REAL DEFAULT 0, total REAL NOT NULL,
  loyalty_earned INTEGER DEFAULT 0, loyalty_used INTEGER DEFAULT 0,
  coupon_code TEXT DEFAULT '', notes TEXT DEFAULT '',
  eta_minutes INTEGER DEFAULT 35, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS order_items(
  id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id),
  item_id INTEGER, name_en TEXT NOT NULL, name_ar TEXT DEFAULT '',
  qty INTEGER NOT NULL, unit_price REAL NOT NULL,
  modifiers_json TEXT DEFAULT '[]', line_total REAL NOT NULL, notes TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS status_history(
  id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL, status TEXT NOT NULL,
  created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reservations(
  id INTEGER PRIMARY KEY, user_id INTEGER, name TEXT NOT NULL, phone TEXT DEFAULT '',
  date TEXT NOT NULL, time TEXT NOT NULL, guests INTEGER NOT NULL,
  table_number INTEGER, area_en TEXT DEFAULT '', occasion TEXT DEFAULT '',
  status TEXT DEFAULT 'confirmed', created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reviews(
  id INTEGER PRIMARY KEY, user_id INTEGER, item_id INTEGER NOT NULL,
  order_id INTEGER, author TEXT NOT NULL, rating INTEGER NOT NULL,
  comment TEXT DEFAULT '', created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS notifications(
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL, body_en TEXT DEFAULT '', body_ar TEXT DEFAULT '',
  is_read INTEGER DEFAULT 0, created_at TEXT NOT NULL);
"""

CATEGORIES = [
    ("starters", "Starters", "المقبلات"),
    ("mains", "Main Courses", "الأطباق الرئيسية"),
    ("grills", "Grills and Shawarma", "المشويات والشاورما"),
    ("pizza-pasta", "Pizza and Pasta", "البيتزا والباستا"),
    ("salads", "Salads and Healthy", "السلطات والصحي"),
    ("sides", "Sides", "الأطباق الجانبية"),
    ("desserts", "Desserts", "الحلويات"),
    ("drinks", "Drinks and Coffee", "المشروبات والقهوة"),
]

# category, name en, name ar, desc en, desc ar, price, old, kcal, prep, rating, reviews, spicy, veg, popular, hue, shape
ITEMS = [
    ("starters", "Hummus Beiruti", "حمص بيروتي", "Silky hummus, olive oil, parsley and warm bread", "حمص ناعم مع زيت الزيتون والبقدونس وخبز ساخن", 24, 29, 320, 8, 4.8, 214, 0, 1, 1, 42, "bowl"),
    ("starters", "Mutabbal Smoked Eggplant", "متبل باذنجان مدخن", "Charred eggplant, tahini, pomegranate", "باذنجان مشوي مع الطحينة والرمان", 26, None, 280, 10, 4.7, 156, 0, 1, 0, 28, "bowl"),
    ("starters", "Crispy Halloumi Bites", "قطع حلومي مقرمشة", "Golden halloumi, honey chili glaze", "حلومي ذهبي مع صوص العسل والفلفل", 34, None, 410, 12, 4.9, 301, 1, 1, 1, 38, "plate"),
    ("starters", "Lentil Soup", "شوربة عدس", "Classic lentil soup, cumin, lemon, crispy bread", "شوربة عدس كلاسيكية مع الكمون والليمون", 19, None, 240, 6, 4.6, 98, 0, 1, 0, 34, "bowl"),
    ("starters", "Dynamite Shrimp", "روبيان ديناميت", "Crispy shrimp in spicy creamy sauce", "روبيان مقرمش بصوص حار كريمي", 46, 54, 520, 14, 4.8, 267, 2, 0, 1, 14, "plate"),
    ("mains", "Chicken Kabsa", "كبسة دجاج", "Fragrant basmati, roasted chicken, nuts and raisins", "أرز بسمتي متبل مع دجاج محمر ومكسرات", 48, 56, 780, 25, 4.9, 432, 1, 0, 1, 30, "platter"),
    ("mains", "Lamb Mandi", "مندي لحم", "Slow smoked lamb over mandi rice with sahawig", "لحم مدخن على أرز المندي مع السحاوق", 78, None, 920, 30, 4.9, 389, 1, 0, 1, 22, "platter"),
    ("mains", "Grilled Salmon", "سلمون مشوي", "Salmon fillet, lemon butter, seasonal vegetables", "فيليه سلمون بزبدة الليمون وخضار موسمية", 84, 96, 610, 22, 4.8, 178, 0, 0, 0, 16, "plate"),
    ("mains", "Butter Chicken", "دجاج بالزبدة", "Creamy tomato curry, basmati rice, naan", "كاري طماطم كريمي مع أرز بسمتي ونان", 54, None, 720, 20, 4.7, 245, 1, 0, 1, 20, "bowl"),
    ("mains", "Beef Stroganoff", "ستروغانوف لحم", "Tender beef, mushroom cream, mashed potato", "لحم طري مع كريمة الفطر وبطاطس مهروسة", 68, None, 760, 24, 4.6, 132, 0, 0, 0, 26, "plate"),
    ("mains", "Vegetable Biryani", "برياني خضار", "Layered basmati, garden vegetables, raita", "بسمتي طبقات مع خضار الحديقة ورايتا", 42, None, 640, 20, 4.5, 117, 2, 1, 0, 44, "platter"),
    ("grills", "Mixed Grill Platter", "مشكل مشويات", "Kebab, shish tawook, lamb chops, garlic sauce", "كباب وشيش طاووق وريش غنم وصوص ثوم", 96, 112, 980, 28, 4.9, 356, 1, 0, 1, 18, "platter"),
    ("grills", "Chicken Shawarma Plate", "صحن شاورما دجاج", "Shaved chicken, fries, pickles, garlic sauce", "دجاج شاورما مع بطاطس ومخلل وصوص ثوم", 44, None, 690, 16, 4.8, 501, 0, 0, 1, 36, "plate"),
    ("grills", "Beef Shawarma Wrap", "ساندويتش شاورما لحم", "Beef, tahini, onion, parsley, saj bread", "لحم مع طحينة وبصل وبقدونس بخبز صاج", 28, None, 540, 12, 4.7, 388, 0, 0, 1, 32, "wrap"),
    ("grills", "Shish Tawook", "شيش طاووق", "Marinated chicken cubes, grilled vegetables", "مكعبات دجاج متبلة مع خضار مشوية", 58, None, 620, 22, 4.7, 204, 0, 0, 0, 24, "plate"),
    ("grills", "Lamb Kebab", "كباب لحم", "Hand minced lamb, sumac onion, flatbread", "لحم مفروم يدويا مع بصل السماق وخبز", 64, 72, 710, 22, 4.8, 229, 1, 0, 0, 12, "plate"),
    ("pizza-pasta", "Margherita Pizza", "بيتزا مارغريتا", "San Marzano tomato, mozzarella, basil", "طماطم سان مارزانو وموزاريلا وريحان", 42, None, 680, 18, 4.7, 276, 0, 1, 1, 8, "pizza"),
    ("pizza-pasta", "Pepperoni Pizza", "بيتزا بيبروني", "Beef pepperoni, mozzarella, oregano", "بيبروني لحم وموزاريلا وأوريغانو", 56, 64, 840, 18, 4.8, 342, 1, 0, 1, 6, "pizza"),
    ("pizza-pasta", "Truffle Alfredo Pasta", "باستا ألفريدو بالترافل", "Creamy alfredo, truffle oil, parmesan", "ألفريدو كريمي مع زيت الترافل وبارميزان", 62, None, 790, 17, 4.8, 198, 0, 1, 0, 40, "bowl"),
    ("pizza-pasta", "Spaghetti Bolognese", "سباغيتي بولونيز", "Slow beef ragu, parmesan, basil", "راغو لحم مطهو ببطء مع بارميزان وريحان", 58, None, 730, 17, 4.6, 167, 0, 0, 0, 10, "bowl"),
    ("salads", "Caesar Salad", "سلطة سيزر", "Romaine, parmesan, croutons, caesar dressing", "خس روماني وبارميزان وخبز محمص وصوص سيزر", 36, None, 380, 10, 4.6, 189, 0, 1, 0, 96, "bowl"),
    ("salads", "Quinoa Avocado Salad", "سلطة كينوا وأفوكادو", "Quinoa, avocado, edamame, citrus dressing", "كينوا وأفوكادو وإيدامامي وصوص حمضيات", 44, 49, 420, 12, 4.7, 143, 0, 1, 1, 110, "bowl"),
    ("salads", "Fattoush", "فتوش", "Crisp vegetables, sumac, pomegranate molasses", "خضار مقرمشة مع سماق ودبس رمان", 28, None, 260, 8, 4.7, 231, 0, 1, 0, 88, "bowl"),
    ("salads", "Grilled Chicken Bowl", "طبق دجاج مشوي صحي", "Chicken, brown rice, greens, tahini lemon", "دجاج وأرز بني وخضار وصوص طحينة وليمون", 52, None, 560, 16, 4.8, 176, 0, 0, 1, 100, "bowl"),
    ("sides", "Truffle Fries", "بطاطس بالترافل", "Crispy fries, truffle oil, parmesan snow", "بطاطس مقرمشة بزيت الترافل وبارميزان", 26, None, 450, 10, 4.8, 264, 0, 1, 1, 46, "plate"),
    ("sides", "Garlic Bread", "خبز بالثوم", "Wood fired bread, garlic butter, herbs", "خبز على الحطب بزبدة الثوم والأعشاب", 18, None, 320, 8, 4.5, 121, 0, 1, 0, 40, "plate"),
    ("sides", "Saffron Rice", "أرز بالزعفران", "Basmati rice, saffron, toasted almonds", "أرز بسمتي بالزعفران ولوز محمص", 22, None, 390, 10, 4.6, 94, 0, 1, 0, 48, "bowl"),
    ("sides", "Grilled Corn Ribs", "أضلاع ذرة مشوية", "Smoked paprika, lime, herb butter", "بابريكا مدخنة وليمون وزبدة أعشاب", 24, None, 300, 12, 4.6, 87, 1, 1, 0, 50, "plate"),
    ("desserts", "Kunafa Cheese", "كنافة بالجبن", "Crisp kunafa, akkawi cheese, pistachio", "كنافة مقرمشة بجبن عكاوي وفستق", 32, 38, 540, 15, 4.9, 318, 0, 1, 1, 42, "plate"),
    ("desserts", "Umm Ali", "أم علي", "Warm pastry, milk, nuts and raisins", "حلوى دافئة بالحليب والمكسرات والزبيب", 30, None, 510, 14, 4.8, 207, 0, 1, 0, 34, "bowl"),
    ("desserts", "Date Pudding", "بودينغ التمر", "Sticky date pudding, caramel, vanilla ice cream", "بودينغ تمر مع كراميل وآيس كريم فانيليا", 36, None, 560, 14, 4.9, 184, 0, 1, 1, 28, "plate"),
    ("desserts", "San Sebastian Cheesecake", "تشيز كيك سان سيباستيان", "Caramelised baked cheesecake, berries", "تشيز كيك مخبوز مكرمل مع توت", 38, None, 480, 8, 4.8, 256, 0, 1, 0, 36, "plate"),
    ("drinks", "Saudi Coffee Pot", "دلة قهوة سعودية", "Cardamom coffee served with dates", "قهوة بالهيل تقدم مع التمر", 28, None, 60, 8, 4.9, 295, 0, 1, 1, 30, "cup"),
    ("drinks", "Fresh Orange Juice", "عصير برتقال طازج", "Cold pressed oranges, no added sugar", "برتقال معصور بارد بدون سكر مضاف", 22, None, 140, 5, 4.7, 172, 0, 1, 0, 34, "cup"),
    ("drinks", "Mint Lemonade", "ليموناضة بالنعناع", "Lemon, fresh mint, lightly sparkling", "ليمون ونعناع طازج مع صودا خفيفة", 20, 24, 120, 5, 4.8, 243, 0, 1, 1, 92, "cup"),
    ("drinks", "Iced Spanish Latte", "لاتيه إسباني مثلج", "Espresso, milk, condensed milk sweetness", "إسبريسو وحليب وحلاوة الحليب المكثف", 24, None, 210, 5, 4.8, 329, 0, 1, 1, 26, "cup"),
]

MODIFIER_GROUPS = [
    ("Size", "الحجم", 0, [("Regular", "عادي", 0), ("Large", "كبير", 12), ("Family", "عائلي", 28)]),
    ("Extras", "إضافات", 1, [("Extra cheese", "جبن إضافي", 8), ("Extra sauce", "صوص إضافي", 5),
                               ("Grilled chicken", "دجاج مشوي", 16), ("Avocado", "أفوكادو", 10),
                               ("Toasted nuts", "مكسرات محمصة", 7)]),
    ("Spice level", "درجة الحرارة", 0, [("Mild", "خفيف", 0), ("Medium", "متوسط", 0), ("Hot", "حار", 0)]),
]

DEMO_USERS = [
    ("Demo Customer", "customer@demo.sa", "0500000001", "customer123", "customer", 420),
    ("Demo Kitchen", "kitchen@demo.sa", "0500000002", "kitchen123", "kitchen", 0),
    ("Demo Manager", "manager@demo.sa", "0500000003", "manager123", "manager", 0),
]

COUPONS = [
    ("WELCOME15", 15, 0, 60, "15 percent off your first order", "خصم 15 بالمئة على أول طلب"),
    ("FAMILY25", 25, 0, 200, "25 percent off family orders over 200 SAR", "خصم 25 بالمئة للطلبات العائلية فوق 200 ريال"),
    ("FREEDEL", 0, 15, 80, "Free delivery value on orders over 80 SAR", "قيمة توصيل مجانية للطلبات فوق 80 ريال"),
    ("LOYAL10", 10, 0, 0, "10 percent off for loyalty members", "خصم 10 بالمئة لأعضاء الولاء"),
]

AREAS = [("Main hall", "القاعة الرئيسية"), ("Terrace", "التراس"), ("Family section", "قسم العائلات"), ("Private room", "غرفة خاصة")]


def connect(path):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def init_db(path, seed=True):
    conn = connect(path)
    conn.executescript(SCHEMA)
    conn.commit()
    if seed and conn.execute("SELECT COUNT(*) c FROM menu_items").fetchone()["c"] == 0:
        seed_demo(conn)
    return conn


def seed_demo(conn):
    now = datetime.now().replace(microsecond=0)
    cat_ids = {}
    for i, (slug, en, ar) in enumerate(CATEGORIES):
        cur = conn.execute("INSERT INTO categories(slug,name_en,name_ar,sort) VALUES(?,?,?,?)", (slug, en, ar, i))
        cat_ids[slug] = cur.lastrowid
    item_ids = []
    for row in ITEMS:
        slug, en, ar, den, dar, price, old, kcal, prep, rating, rc, spicy, veg, pop, hue, shape = row
        cur = conn.execute(
            "INSERT INTO menu_items(category_id,name_en,name_ar,desc_en,desc_ar,price,old_price,calories,"
            "prep_minutes,rating,reviews_count,spicy,vegetarian,popular,hue,shape) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            (cat_ids[slug], en, ar, den, dar, price, old, kcal, prep, rating, rc, spicy, veg, pop, hue, shape))
        item_ids.append(cur.lastrowid)
        for gen, gar, multi, options in MODIFIER_GROUPS:
            for nen, nar, mprice in options:
                conn.execute("INSERT INTO modifiers(item_id,group_en,group_ar,name_en,name_ar,price,multi) VALUES(?,?,?,?,?,?,?)",
                             (cur.lastrowid, gen, gar, nen, nar, mprice, multi))
    user_ids = {}
    for name, email, phone, password, role, points in DEMO_USERS:
        digest, salt = hash_password(password)
        cur = conn.execute(
            "INSERT INTO users(name,email,phone,password_hash,salt,role,loyalty_points,created_at) VALUES(?,?,?,?,?,?,?,?)",
            (name, email, phone, digest, salt, role, points, now.isoformat()))
        user_ids[role] = cur.lastrowid
    for code, pct, amount, min_order, ten, tar in COUPONS:
        conn.execute("INSERT INTO coupons(code,percent,amount,min_order,title_en,title_ar,expires) VALUES(?,?,?,?,?,?,?)",
                     (code, pct, amount, min_order, ten, tar, (now + timedelta(days=90)).date().isoformat()))
    for n in range(1, 13):
        area = AREAS[(n - 1) % len(AREAS)]
        conn.execute("INSERT INTO dining_tables(number,seats,area_en,area_ar,qr_code,status) VALUES(?,?,?,?,?,?)",
                     (n, 2 + (n % 4) * 2, area[0], area[1], f"TABLE-{n:02d}", "free" if n % 3 else "occupied"))
    for item_id in item_ids[:3] + item_ids[5:7]:
        conn.execute("INSERT OR IGNORE INTO favorites(user_id,item_id) VALUES(?,?)", (user_ids["customer"], item_id))

    rng = random.Random(20261221)
    items = [dict(r) for r in conn.execute("SELECT * FROM menu_items")]
    names = ["Sara A.", "Mohammed K.", "Noura S.", "Khalid R.", "Lama H.", "Fahad M.", "Reem T.", "Omar B."]
    statuses = ["delivered", "delivered", "delivered", "completed", "completed"]
    order_no = 1000
    for day in range(13, -1, -1):
        for _ in range(rng.randint(5, 9)):
            order_no += 1
            hour = rng.choice([12, 13, 13, 14, 18, 19, 19, 20, 20, 21, 22])
            created = (now - timedelta(days=day)).replace(hour=hour, minute=rng.randint(0, 59))
            chosen = rng.sample(items, rng.randint(1, 4))
            lines, subtotal = [], 0.0
            for it in chosen:
                qty = rng.randint(1, 3)
                line = round(it["price"] * qty, 2)
                subtotal += line
                lines.append((it, qty, line))
            otype = rng.choice(["delivery", "delivery", "pickup", "dine-in"])
            fee = 15.0 if otype == "delivery" and subtotal < 150 else 0.0
            discount = round(subtotal * 0.1, 2) if rng.random() < 0.25 else 0.0
            total = round(subtotal - discount + fee, 2)
            status = rng.choice(statuses) if day > 0 else rng.choice(["received", "preparing", "ready", "delivered"])
            cur = conn.execute(
                "INSERT INTO orders(code,user_id,customer_name,phone,order_type,table_number,address,status,payment,"
                "subtotal,discount,delivery_fee,vat_included,total,loyalty_earned,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                (f"ORD-{order_no}", user_ids["customer"] if rng.random() < 0.4 else None,
                 rng.choice(names), "0500000000", otype, rng.randint(1, 12) if otype == "dine-in" else None,
                 "Riyadh demo address" if otype == "delivery" else "", status,
                 rng.choice(["card", "apple-pay", "cash"]), round(subtotal, 2), discount, fee,
                 round(total * 15 / 115, 2), total, int(total // 10), created.isoformat()))
            for it, qty, line in lines:
                conn.execute("INSERT INTO order_items(order_id,item_id,name_en,name_ar,qty,unit_price,modifiers_json,line_total)"
                             " VALUES(?,?,?,?,?,?,?,?)",
                             (cur.lastrowid, it["id"], it["name_en"], it["name_ar"], qty, it["price"], "[]", line))
            conn.execute("INSERT INTO status_history(order_id,status,created_at) VALUES(?,?,?)",
                         (cur.lastrowid, status, created.isoformat()))
    review_texts = [
        (5, "Excellent flavour and the food arrived hot."),
        (5, "Best version of this dish I have had in Riyadh."),
        (4, "Very good, generous portion and fresh ingredients."),
        (5, "Family favourite, we order it every weekend."),
        (4, "Tasty and well packed, will order again."),
    ]
    for i, item_id in enumerate(item_ids[::4]):
        rating, comment = review_texts[i % len(review_texts)]
        conn.execute("INSERT INTO reviews(user_id,item_id,author,rating,comment,created_at) VALUES(?,?,?,?,?,?)",
                     (user_ids["customer"], item_id, names[i % len(names)], rating, comment,
                      (now - timedelta(days=i)).isoformat()))
    for i in range(4):
        d = now + timedelta(days=i)
        conn.execute("INSERT INTO reservations(user_id,name,phone,date,time,guests,table_number,area_en,occasion,status,created_at)"
                     " VALUES(?,?,?,?,?,?,?,?,?,?,?)",
                     (user_ids["customer"], names[i], "0500000000", d.date().isoformat(),
                      ["19:00", "20:30", "13:00", "21:00"][i], 2 + i, i + 2, AREAS[i % 4][0],
                      ["Family dinner", "Birthday", "Business lunch", ""][i], "confirmed", now.isoformat()))
    notes = [
        ("Welcome offer unlocked", "تم تفعيل عرض الترحيب", "Use WELCOME15 for 15 percent off.", "استخدم WELCOME15 لخصم 15 بالمئة."),
        ("Loyalty points updated", "تم تحديث نقاط الولاء", "You have 420 points ready to redeem.", "لديك 420 نقطة جاهزة للاستبدال."),
        ("New seasonal dishes", "أطباق موسمية جديدة", "Try the new date pudding and kunafa.", "جرب بودينغ التمر والكنافة الجديدين."),
    ]
    for ten, tar, ben, bar in notes:
        conn.execute("INSERT INTO notifications(user_id,title_en,title_ar,body_en,body_ar,created_at) VALUES(?,?,?,?,?,?)",
                     (user_ids["customer"], ten, tar, ben, bar, now.isoformat()))
    conn.commit()
