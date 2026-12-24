#!/usr/bin/env python3
"""Restaurant Ordering Platform command line entry point.

Developed by Abdalmahmoud Adil Alnoor Suliman.

Usage:
  python3 app.py serve [--host 127.0.0.1] [--port 8090] [--db data/restaurant.db]
  python3 app.py seed [--db data/restaurant.db] [--force]
  python3 app.py demo-info
"""
import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from restaurant.db import init_db
from restaurant.server import serve

DEFAULT_DB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "restaurant.db")


def main():
    parser = argparse.ArgumentParser(description="Restaurant Ordering Platform by Abdalmahmoud Adil Alnoor Suliman")
    sub = parser.add_subparsers(dest="command")
    serve_p = sub.add_parser("serve", help="Run the web app and REST API")
    serve_p.add_argument("--host", default="127.0.0.1")
    serve_p.add_argument("--port", type=int, default=8090)
    serve_p.add_argument("--db", default=DEFAULT_DB)
    seed_p = sub.add_parser("seed", help="Create the database with honest demo data")
    seed_p.add_argument("--db", default=DEFAULT_DB)
    seed_p.add_argument("--force", action="store_true", help="Delete an existing database first")
    sub.add_parser("demo-info", help="Print demo accounts and key facts")
    args = parser.parse_args()

    if args.command == "seed":
        if args.force and os.path.exists(args.db):
            os.remove(args.db)
        conn = init_db(args.db)
        items = conn.execute("SELECT COUNT(*) c FROM menu_items").fetchone()["c"]
        orders = conn.execute("SELECT COUNT(*) c FROM orders").fetchone()["c"]
        conn.close()
        print(f"Seeded {args.db}: {items} menu items, {orders} demo orders")
    elif args.command == "demo-info":
        print("Restaurant Ordering Platform, developed by Abdalmahmoud Adil Alnoor Suliman")
        print("Demo customer: customer@demo.sa / customer123")
        print("Demo kitchen:  kitchen@demo.sa / kitchen123")
        print("Demo manager:  manager@demo.sa / manager123")
        print("Coupons: WELCOME15, FAMILY25, FREEDEL, LOYAL10")
        print("All seeded data is demo data. Prices in SAR include VAT.")
    else:
        serve(getattr(args, "db", DEFAULT_DB), getattr(args, "host", "127.0.0.1"),
              getattr(args, "port", 8090))


if __name__ == "__main__":
    main()
