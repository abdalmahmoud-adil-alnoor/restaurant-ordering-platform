"""HTTP server: REST API plus the premium web frontend. Standard library only.

Developed by Abdalmahmoud Adil Alnoor Suliman.
"""
import json
import mimetypes
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

from . import service
from .db import init_db

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(ROOT, "web")


def make_handler(db_path):
    class Handler(BaseHTTPRequestHandler):
        server_version = "RestaurantPlatform/1.0"

        def log_message(self, *args):
            pass

        # helpers -------------------------------------------------
        def send_json(self, payload, status=200):
            body = json.dumps(payload, ensure_ascii=False).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def read_json(self):
            length = int(self.headers.get("Content-Length") or 0)
            if not length:
                return {}
            try:
                return json.loads(self.rfile.read(length) or b"{}")
            except json.JSONDecodeError:
                raise service.ServiceError("Request body must be valid JSON")

        def current_user(self, conn):
            auth = self.headers.get("Authorization", "")
            token = auth[7:] if auth.startswith("Bearer ") else ""
            return service.user_for_token(conn, token), token

        def route(self, method):
            parsed = urlparse(self.path)
            path, query = parsed.path.rstrip("/") or "/", parse_qs(parsed.query)
            q = {k: v[0] for k, v in query.items()}
            if not path.startswith("/api"):
                return self.serve_static(path)
            conn = init_db(db_path)
            try:
                user, token = self.current_user(conn)
                body = self.read_json() if method in ("POST", "PATCH", "PUT") else {}
                result, status = self.dispatch(conn, user, token, method, path, q, body)
                self.send_json(result, status)
            except service.ServiceError as exc:
                self.send_json({"error": str(exc)}, exc.status)
            except Exception as exc:  # keep API errors JSON shaped
                self.send_json({"error": f"Server error: {exc}"}, 500)
            finally:
                conn.close()

        def dispatch(self, conn, user, token, method, path, q, body):
            parts = [p for p in path.split("/") if p]
            if path == "/api/health":
                return {"status": "ok", "service": "Restaurant Ordering Platform",
                        "developer": "Abdalmahmoud Adil Alnoor Suliman"}, 200
            if path == "/api/auth/register" and method == "POST":
                return service.register(conn, body.get("name"), body.get("email"),
                                        body.get("password"), body.get("phone", "")), 201
            if path == "/api/auth/login" and method == "POST":
                return service.login(conn, body.get("email"), body.get("password")), 200
            if path == "/api/auth/logout" and method == "POST":
                service.logout(conn, token)
                return {"ok": True}, 200
            if path == "/api/auth/me":
                service.require_role(user)
                return {"user": service.public_user(user)}, 200
            if path == "/api/categories":
                return {"categories": service.list_categories(conn)}, 200
            if path == "/api/menu":
                return {"items": service.list_menu(conn, q.get("category"), q.get("q", ""),
                                                   q.get("vegetarian") == "1", q.get("sort", "popular"),
                                                   q.get("all") != "1")}, 200
            if len(parts) == 3 and parts[:2] == ["api", "menu"] and method == "PATCH":
                service.require_role(user, "manager")
                return {"item": service.update_menu_item(conn, int(parts[2]), body)}, 200
            if path == "/api/offers":
                return {"coupons": service.list_coupons(conn)}, 200
            if path == "/api/tables":
                return {"tables": service.list_tables(conn)}, 200
            if path == "/api/coupons/validate" and method == "POST":
                coupon = service.validate_coupon(conn, body.get("code", ""), float(body.get("subtotal", 0)))
                return {"coupon": coupon}, 200
            if path == "/api/cart/price" and method == "POST":
                priced = service.price_order(conn, body.get("items") or [], body.get("order_type", "delivery"),
                                             body.get("coupon_code", ""), body.get("loyalty_points", 0), user)
                priced.pop("lines", None)
                return priced, 200
            if path == "/api/orders" and method == "POST":
                return {"order": service.create_order(conn, user, body)}, 201
            if path == "/api/orders":
                return {"orders": service.list_orders(conn, user, q.get("scope", "mine"))}, 200
            if path == "/api/kitchen/queue":
                return {"orders": service.list_orders(conn, user, "kitchen")}, 200
            if len(parts) == 3 and parts[:2] == ["api", "orders"]:
                order = service.get_order(conn, int(parts[2]))
                if user and user["role"] == "customer" and order["user_id"] != user["id"]:
                    raise service.ServiceError("Order not found", 404)
                return {"order": order}, 200
            if len(parts) == 4 and parts[:2] == ["api", "orders"] and parts[3] == "status" and method == "POST":
                return {"order": service.update_order_status(conn, user, int(parts[2]), body.get("status", ""))}, 200
            if path == "/api/favorites" and method == "GET":
                return {"favorites": service.list_favorites(conn, user)}, 200
            if path == "/api/favorites" and method == "POST":
                return service.toggle_favorite(conn, user, int(body.get("item_id"))), 200
            if path == "/api/reservations" and method == "POST":
                return {"reservation": service.create_reservation(conn, user, body)}, 201
            if path == "/api/reservations":
                return {"reservations": service.list_reservations(conn, user)}, 200
            if len(parts) == 4 and parts[:2] == ["api", "reservations"] and parts[3] == "cancel" and method == "POST":
                return service.cancel_reservation(conn, user, int(parts[2])), 200
            if path == "/api/reviews" and method == "POST":
                return {"review": service.add_review(conn, user, body)}, 201
            if path == "/api/reviews":
                item_id = int(q["item_id"]) if q.get("item_id") else None
                return {"reviews": service.list_reviews(conn, item_id)}, 200
            if path == "/api/notifications" and method == "POST":
                return service.mark_notifications_read(conn, user), 200
            if path == "/api/notifications":
                return {"notifications": service.list_notifications(conn, user)}, 200
            if path == "/api/admin/analytics":
                return service.analytics(conn, user), 200
            if path == "/api/admin/orders":
                return {"orders": service.list_orders(conn, user, "all")}, 200
            raise service.ServiceError("Route not found", 404)

        def serve_static(self, path):
            if path == "/":
                path = "/index.html"
            full = os.path.normpath(os.path.join(WEB, path.lstrip("/")))
            if not full.startswith(WEB) or not os.path.isfile(full):
                return self.send_json({"error": "Not found"}, 404)
            with open(full, "rb") as fh:
                body = fh.read()
            self.send_response(200)
            self.send_header("Content-Type", mimetypes.guess_type(full)[0] or "text/plain")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            self.route("GET")

        def do_POST(self):
            self.route("POST")

        def do_PATCH(self):
            self.route("PATCH")

    return Handler


def serve(db_path, host="127.0.0.1", port=8090):
    init_db(db_path).close()
    server = ThreadingHTTPServer((host, port), make_handler(db_path))
    print(f"Restaurant Ordering Platform: http://{host}:{port}")
    print("Developed by Abdalmahmoud Adil Alnoor Suliman")
    print("Demo accounts: customer@demo.sa / customer123, kitchen@demo.sa / kitchen123, manager@demo.sa / manager123")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.shutdown()
