"""Tests for the Restaurant Ordering Platform.

Developed by Abdalmahmoud Adil Alnoor Suliman.
Run: python3 -m unittest discover -s tests -v
"""
import json
import os
import sys
import tempfile
import threading
import unittest
import urllib.request
from datetime import datetime, timedelta
from http.server import ThreadingHTTPServer

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from restaurant import service
from restaurant.db import init_db
from restaurant.server import make_handler


class RestaurantTestCase(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.db_path = os.path.join(self.tmp.name, "test.db")
        self.conn = init_db(self.db_path)
        self.customer = self.login("customer@demo.sa", "customer123")
        self.kitchen = self.login("kitchen@demo.sa", "kitchen123")
        self.manager = self.login("manager@demo.sa", "manager123")

    def tearDown(self):
        self.conn.close()
        self.tmp.cleanup()

    def login(self, email, password):
        auth = service.login(self.conn, email, password)
        return service.user_for_token(self.conn, auth["token"])

    def an_item(self):
        return service.list_menu(self.conn)[0]


class TestSeedAndMenu(RestaurantTestCase):
    def test_seed_has_full_menu(self):
        self.assertEqual(len(service.list_menu(self.conn)), 36)
        self.assertEqual(len(service.list_categories(self.conn)), 8)

    def test_every_item_has_modifiers_and_arabic(self):
        for item in service.list_menu(self.conn):
            self.assertGreaterEqual(len(item["modifiers"]), 11)
            self.assertTrue(item["name_ar"])
            self.assertGreater(item["price"], 0)

    def test_menu_filter_by_category(self):
        grills = service.list_menu(self.conn, category="grills")
        self.assertTrue(grills)
        self.assertTrue(all(i["category_slug"] == "grills" for i in grills))

    def test_menu_search_arabic_and_english(self):
        self.assertTrue(service.list_menu(self.conn, query="kabsa"))
        self.assertTrue(service.list_menu(self.conn, query="كبسة"))

    def test_vegetarian_filter(self):
        items = service.list_menu(self.conn, vegetarian=True)
        self.assertTrue(items and all(i["vegetarian"] for i in items))

    def test_sort_by_price(self):
        items = service.list_menu(self.conn, sort="price-low")
        self.assertEqual([i["price"] for i in items], sorted(i["price"] for i in items))

    def test_manager_can_hide_and_reprice_item(self):
        item = self.an_item()
        updated = service.update_menu_item(self.conn, item["id"], {"price": 99, "available": 0})
        self.assertEqual(updated["price"], 99)
        self.assertNotIn(item["id"], [i["id"] for i in service.list_menu(self.conn)])

    def test_tables_have_qr_codes(self):
        tables = service.list_tables(self.conn)
        self.assertEqual(len(tables), 12)
        self.assertTrue(all(t["qr_code"].startswith("TABLE-") for t in tables))


class TestAuth(RestaurantTestCase):
    def test_demo_accounts_and_roles(self):
        self.assertEqual(self.customer["role"], "customer")
        self.assertEqual(self.kitchen["role"], "kitchen")
        self.assertEqual(self.manager["role"], "manager")

    def test_wrong_password_rejected(self):
        with self.assertRaises(service.ServiceError):
            service.login(self.conn, "customer@demo.sa", "wrong")

    def test_register_grants_welcome_points(self):
        auth = service.register(self.conn, "New Guest", "guest@example.com", "secret1", "0555")
        self.assertEqual(auth["user"]["loyalty_points"], 50)
        self.assertEqual(auth["user"]["role"], "customer")

    def test_duplicate_email_rejected(self):
        with self.assertRaises(service.ServiceError):
            service.register(self.conn, "Copy", "customer@demo.sa", "secret1")

    def test_role_guard(self):
        with self.assertRaises(service.ServiceError):
            service.analytics(self.conn, self.customer)
        with self.assertRaises(service.ServiceError):
            service.require_role(None)


class TestPricing(RestaurantTestCase):
    def lines(self, qty=1):
        item = [i for i in service.list_menu(self.conn) if i["name_en"] == "Chicken Kabsa"][0]
        return [{"item_id": item["id"], "qty": qty, "modifier_ids": []}]

    def test_delivery_fee_and_free_threshold(self):
        small = service.price_order(self.conn, self.lines(1), "delivery")
        self.assertEqual(small["delivery_fee"], 15)
        big = service.price_order(self.conn, self.lines(4), "delivery")
        self.assertEqual(big["delivery_fee"], 0)

    def test_pickup_and_dine_in_have_no_fee(self):
        for otype in ("pickup", "dine-in"):
            self.assertEqual(service.price_order(self.conn, self.lines(1), otype)["delivery_fee"], 0)

    def test_percent_coupon(self):
        priced = service.price_order(self.conn, self.lines(2), "pickup", "WELCOME15")
        self.assertAlmostEqual(priced["coupon_discount"], round(priced["subtotal"] * 0.15, 2))

    def test_coupon_minimum_enforced(self):
        with self.assertRaises(service.ServiceError):
            service.price_order(self.conn, self.lines(1), "pickup", "FAMILY25")

    def test_invalid_coupon_rejected(self):
        with self.assertRaises(service.ServiceError):
            service.validate_coupon(self.conn, "NOPE", 500)

    def test_freedel_coupon_removes_fee(self):
        priced = service.price_order(self.conn, self.lines(2), "delivery", "FREEDEL")
        self.assertEqual(priced["delivery_fee"], 0)

    def test_modifiers_add_to_unit_price(self):
        item = self.an_item()
        extra = [m for m in item["modifiers"] if m["price"] == 12][0]
        priced = service.price_order(self.conn, [{"item_id": item["id"], "qty": 1,
                                                  "modifier_ids": [extra["id"]]}], "pickup")
        self.assertEqual(priced["subtotal"], item["price"] + 12)

    def test_modifier_from_other_item_rejected(self):
        item, other = service.list_menu(self.conn)[:2]
        with self.assertRaises(service.ServiceError):
            service.price_order(self.conn, [{"item_id": item["id"], "qty": 1,
                                             "modifier_ids": [other["modifiers"][0]["id"]]}], "pickup")

    def test_loyalty_redemption_capped_at_twenty_percent(self):
        priced = service.price_order(self.conn, self.lines(2), "pickup", "", 100000, self.customer)
        self.assertLessEqual(priced["points_value"], round(priced["subtotal"] * 0.20, 2) + 0.01)
        self.assertLessEqual(priced["points_used"], self.customer["loyalty_points"])

    def test_vat_included_portion(self):
        priced = service.price_order(self.conn, self.lines(2), "pickup")
        self.assertAlmostEqual(priced["vat_included"], round(priced["total"] * 15 / 115, 2))

    def test_empty_cart_rejected(self):
        with self.assertRaises(service.ServiceError):
            service.price_order(self.conn, [], "delivery")


class TestOrders(RestaurantTestCase):
    def place(self, otype="delivery", **extra):
        item = self.an_item()
        payload = {"order_type": otype, "address": "Riyadh, Al Olaya",
                   "items": [{"item_id": item["id"], "qty": 2, "modifier_ids": []}]}
        payload.update(extra)
        return service.create_order(self.conn, self.customer, payload)

    def test_create_order_totals_and_loyalty(self):
        before = self.customer["loyalty_points"]
        order = self.place()
        self.assertEqual(order["status"], "received")
        self.assertTrue(order["code"].startswith("ORD-"))
        after = self.conn.execute("SELECT loyalty_points FROM users WHERE id=?",
                                  (self.customer["id"],)).fetchone()[0]
        self.assertEqual(after, before + order["loyalty_earned"])

    def test_delivery_requires_address(self):
        with self.assertRaises(service.ServiceError):
            self.place(address="")

    def test_dine_in_requires_table(self):
        with self.assertRaises(service.ServiceError):
            self.place(otype="dine-in", address="")
        order = self.place(otype="dine-in", address="", table_number=4)
        self.assertEqual(order["table_number"], 4)

    def test_kitchen_flow_transitions(self):
        order = self.place()
        for status in ("confirmed", "preparing", "ready", "on-the-way", "delivered"):
            order = service.update_order_status(self.conn, self.kitchen, order["id"], status)
        self.assertEqual(order["status"], "delivered")
        self.assertEqual(len(order["history"]), 6)

    def test_invalid_transition_rejected(self):
        order = self.place()
        with self.assertRaises(service.ServiceError):
            service.update_order_status(self.conn, self.kitchen, order["id"], "delivered")

    def test_customer_cannot_advance_but_can_cancel_own(self):
        order = self.place()
        with self.assertRaises(service.ServiceError):
            service.update_order_status(self.conn, self.customer, order["id"], "confirmed")
        cancelled = service.update_order_status(self.conn, self.customer, order["id"], "cancelled")
        self.assertEqual(cancelled["status"], "cancelled")

    def test_kitchen_queue_lists_active_only(self):
        order = self.place()
        queue_ids = [o["id"] for o in service.list_orders(self.conn, self.kitchen, "kitchen")]
        self.assertIn(order["id"], queue_ids)
        with self.assertRaises(service.ServiceError):
            service.list_orders(self.conn, self.customer, "kitchen")

    def test_order_creates_notification(self):
        self.place()
        notes = service.list_notifications(self.conn, self.customer)
        self.assertTrue(any("received" in n["title_en"].lower() for n in notes))


class TestExtras(RestaurantTestCase):
    def test_favorite_toggle(self):
        item = self.an_item()
        first = service.toggle_favorite(self.conn, self.customer, item["id"])
        second = service.toggle_favorite(self.conn, self.customer, item["id"])
        self.assertNotEqual(first["favorite"], second["favorite"])

    def test_reservation_and_clash(self):
        when = datetime.now() + timedelta(days=3)
        payload = {"name": "Guest", "date": when.date().isoformat(), "time": "20:00",
                   "guests": 4, "table_number": 9}
        made = service.create_reservation(self.conn, self.customer, payload)
        self.assertEqual(made["status"], "confirmed")
        with self.assertRaises(service.ServiceError):
            service.create_reservation(self.conn, self.customer, payload)

    def test_past_reservation_rejected(self):
        with self.assertRaises(service.ServiceError):
            service.create_reservation(self.conn, self.customer,
                                       {"name": "Guest", "date": "2020-01-01", "time": "20:00", "guests": 2})

    def test_cancel_reservation_ownership(self):
        when = datetime.now() + timedelta(days=2)
        made = service.create_reservation(self.conn, self.customer,
                                          {"name": "Guest", "date": when.date().isoformat(),
                                           "time": "19:00", "guests": 2, "table_number": 11})
        other = service.user_for_token(self.conn,
                                       service.register(self.conn, "Other", "o@example.com", "secret1")["token"])
        with self.assertRaises(service.ServiceError):
            service.cancel_reservation(self.conn, other, made["id"])
        self.assertEqual(service.cancel_reservation(self.conn, self.customer, made["id"])["status"], "cancelled")

    def test_review_updates_rating(self):
        item = self.an_item()
        review = service.add_review(self.conn, self.customer,
                                    {"item_id": item["id"], "rating": 5, "comment": "Superb"})
        self.assertEqual(review["rating"], 5)
        updated = [i for i in service.list_menu(self.conn) if i["id"] == item["id"]][0]
        self.assertEqual(updated["reviews_count"], item["reviews_count"] + 1)

    def test_invalid_rating_rejected(self):
        with self.assertRaises(service.ServiceError):
            service.add_review(self.conn, self.customer, {"item_id": self.an_item()["id"], "rating": 9})

    def test_analytics_shape(self):
        data = service.analytics(self.conn, self.manager)
        self.assertGreater(data["total_orders"], 50)
        self.assertGreater(data["revenue"], 0)
        self.assertEqual(len(data["peak_hours"]), 14)
        self.assertTrue(data["top_dishes"])
        self.assertTrue(data["sales_by_day"])
        self.assertTrue(data["sales_by_category"])


class TestHttpApi(RestaurantTestCase):
    def setUp(self):
        super().setUp()
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), make_handler(self.db_path))
        self.port = self.server.server_address[1]
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self):
        self.server.shutdown()
        super().tearDown()

    def call(self, path, method="GET", body=None, token=None):
        req = urllib.request.Request(
            f"http://127.0.0.1:{self.port}{path}", method=method,
            data=json.dumps(body).encode() if body is not None else None,
            headers={"Content-Type": "application/json",
                     **({"Authorization": f"Bearer {token}"} if token else {})})
        try:
            with urllib.request.urlopen(req, timeout=5) as res:
                return res.status, json.loads(res.read())
        except urllib.error.HTTPError as exc:
            return exc.code, json.loads(exc.read())

    def test_health_and_menu(self):
        status, data = self.call("/api/health")
        self.assertEqual(status, 200)
        self.assertIn("Abdalmahmoud", data["developer"])
        status, data = self.call("/api/menu")
        self.assertEqual(len(data["items"]), 36)

    def test_full_order_flow_over_http(self):
        status, auth = self.call("/api/auth/login", "POST",
                                 {"email": "customer@demo.sa", "password": "customer123"})
        self.assertEqual(status, 200)
        token = auth["token"]
        _, menu = self.call("/api/menu")
        status, placed = self.call("/api/orders", "POST",
                                   {"order_type": "pickup",
                                    "items": [{"item_id": menu["items"][0]["id"], "qty": 1}]}, token)
        self.assertEqual(status, 201)
        order_id = placed["order"]["id"]
        _, kitchen_auth = self.call("/api/auth/login", "POST",
                                    {"email": "kitchen@demo.sa", "password": "kitchen123"})
        status, moved = self.call(f"/api/orders/{order_id}/status", "POST",
                                  {"status": "confirmed"}, kitchen_auth["token"])
        self.assertEqual(moved["order"]["status"], "confirmed")

    def test_analytics_requires_manager_over_http(self):
        _, auth = self.call("/api/auth/login", "POST",
                            {"email": "customer@demo.sa", "password": "customer123"})
        status, _ = self.call("/api/admin/analytics", token=auth["token"])
        self.assertEqual(status, 403)

    def test_static_frontend_served(self):
        with urllib.request.urlopen(f"http://127.0.0.1:{self.port}/", timeout=5) as res:
            html = res.read().decode()
        self.assertIn("Abdalmahmoud Adil Alnoor Suliman", html)


if __name__ == "__main__":
    unittest.main()
