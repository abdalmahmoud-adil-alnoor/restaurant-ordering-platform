# Restaurant Ordering Platform

A premium bilingual restaurant ordering platform for delivery, pickup and dine in service, with a kitchen display queue, table reservations, table QR ordering, loyalty points, offers, reviews and manager analytics.

Developed by **Abdalmahmoud Adil Alnoor Suliman** (عبدالمحمود عادل النور سليمان).

## Highlights

- Arabic RTL and English interface with a one tap language switch. Every dish, category, modifier, offer and notification carries both languages.
- Rich menu of 36 dishes in 8 categories with SVG dish artwork generated in code, ratings, review counts, calories, preparation time, spice level, vegetarian and popular tags, old prices and live search, category, vegetarian and sort filters.
- Dish customisation modal with size, extras and spice level modifier groups, quantity and a live price.
- Cart drawer with quantity controls, a free delivery progress bar, coupon codes, loyalty point redemption and a full totals breakdown including the VAT portion. Prices are in SAR and include VAT.
- Checkout for delivery, pickup and dine in. Dine in orders attach a table number and show that table QR ordering code. Payment choices are card, Apple Pay and cash. No real payment is taken in the demo.
- Live order tracking with a six step timeline for delivery orders, status history, cancellation before preparation finishes, reorder, and polling so the customer view follows the kitchen.
- Kitchen display queue with columns for received, confirmed, preparing, ready and on the way, showing items, modifiers, notes and one tap advance buttons.
- Table reservations with date, time, guests, table, area and occasion, double booking clash checks, cancellation, and a tables gallery where every one of the 12 tables shows its own QR ordering code.
- Loyalty programme: earn 1 point per 10 SAR, redeem 100 points for 10 SAR up to 20 percent of an order, with a points dashboard.
- Offers and coupons: WELCOME15, FAMILY25, FREEDEL and LOYAL10, with minimum order rules.
- Favorites with a heart toggle on every dish and a dedicated favorites view.
- Reviews and ratings per dish, with the dish average rating updated on every new review.
- Notifications centre with unread badges for order, reservation, loyalty and offer updates.
- Manager analytics: revenue, order count, average order, sales by day chart, peak hours chart, top dishes, sales by category, orders by type, recent orders table, and menu control to reprice dishes or hide them from the menu.
- Three roles with real authentication: customer, kitchen and manager. Passwords are hashed with PBKDF2 and sessions use bearer tokens.
- Two ways to run the same premium interface: against the Python REST API with SQLite, or as a fully static live demo that runs in the browser with localStorage and needs no server or CDN.

## Demo accounts

One click sign in is built into the interface. The same accounts work in both modes.

| Role | Email | Password |
| --- | --- | --- |
| Customer | customer@demo.sa | customer123 |
| Kitchen | kitchen@demo.sa | kitchen123 |
| Manager | manager@demo.sa | manager123 |

All seeded data is honest demo data created for evaluation: 36 dishes, 84 sample orders across 14 days so the analytics charts are meaningful, sample reviews, reservations and notifications. Prices are in Saudi Riyal and include VAT.

## Quick start, full stack

Requires Python 3.10 or newer. No third party packages are needed.

```bash
python3 app.py seed --force
python3 app.py serve --port 8090
```

Then open http://127.0.0.1:8090 in your browser.

Other commands:

```bash
python3 app.py demo-info
python3 app.py serve --host 0.0.0.0 --port 8090 --db data/restaurant.db
```

## Quick start, static live demo

Open `live-demo/index.html` in any modern browser, or serve the folder with any static host. Everything, including ordering, the kitchen queue and manager analytics, runs locally in the browser and persists with localStorage. There are no external requests and no CDN assets.

## REST API

Base path `/api`. Send `Authorization: Bearer <token>` after signing in.

| Method | Route | Who | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | Anyone | Service status |
| POST | `/api/auth/register` | Anyone | Create a customer account, grants 50 welcome points |
| POST | `/api/auth/login` | Anyone | Sign in and receive a token |
| POST | `/api/auth/logout` | Signed in | End the session |
| GET | `/api/auth/me` | Signed in | Current user |
| GET | `/api/categories` | Anyone | Menu categories |
| GET | `/api/menu` | Anyone | Menu items with modifiers. Supports `category`, `q`, `vegetarian`, `sort`, `all` |
| PATCH | `/api/menu/{id}` | Manager | Reprice, rename or hide a dish |
| GET | `/api/offers` | Anyone | Active coupons |
| POST | `/api/coupons/validate` | Anyone | Validate a coupon against a subtotal |
| GET | `/api/tables` | Anyone | Dining tables with QR codes |
| POST | `/api/cart/price` | Anyone | Price a cart with coupon and points |
| POST | `/api/orders` | Customer | Place an order |
| GET | `/api/orders?scope=mine` | Signed in | My orders. Staff may use `scope=all` or `scope=kitchen` |
| GET | `/api/orders/{id}` | Owner or staff | One order with items and history |
| POST | `/api/orders/{id}/status` | Kitchen, manager, or owner cancelling | Advance or cancel an order |
| GET | `/api/kitchen/queue` | Kitchen, manager | Active kitchen queue |
| GET, POST | `/api/favorites` | Signed in | List or toggle favorites |
| GET, POST | `/api/reservations` | Signed in | List or create reservations |
| POST | `/api/reservations/{id}/cancel` | Owner or manager | Cancel a reservation |
| GET, POST | `/api/reviews` | Anyone, signed in to post | Dish reviews |
| GET, POST | `/api/notifications` | Signed in | List notifications, or mark all read |
| GET | `/api/admin/analytics` | Manager | Sales, peak hours, top dishes and more |
| GET | `/api/admin/orders` | Kitchen, manager | All recent orders |

Order status flow: received, confirmed, preparing, ready, then on the way and delivered for delivery, or completed for pickup and dine in. Invalid transitions are rejected by the service layer.

Pricing rules live in one place and are mirrored in the browser demo: delivery fee 15 SAR, free at 150 SAR after coupon discount, VAT at 15 percent included in prices, loyalty earn 1 point per 10 SAR and redeem 100 points for 10 SAR up to 20 percent of the order.

## Project structure

```text
restaurant-ordering-platform/
  app.py                     Command line: serve, seed, demo-info
  restaurant/
    auth.py                  PBKDF2 password hashing and session tokens
    db.py                    SQLite schema and honest demo seed data
    service.py               Pricing, orders, kitchen flow, reservations, analytics
    server.py                Standard library HTTP server and REST routing
  web/                       Premium frontend served by the Python backend
  live-demo/                 The same frontend as a static localStorage demo
  assets/                    Premium preview and features images
  tests/                     Python unittest suite and Node live demo checks
  scripts_make_assets.py     Regenerates the preview images with PIL
```

The frontend is a single shared codebase. `web/config.js` selects API mode and `live-demo/config.js` selects local mode, so both experiences stay identical.

## Tests

```bash
python3 -m unittest discover -s tests -v
node tests/live_demo.test.js
```

The Python suite covers seed data, menu filtering in Arabic and English, authentication and roles, pricing rules, coupons, modifiers, loyalty caps, the full kitchen status flow, reservations and clash checks, reviews, analytics and the HTTP API end to end. The Node checks cover the shared pricing, filtering, status flow and analytics logic plus live demo self containment.

## Design notes

- Warm charcoal, amber and copper palette with glass panels, soft shadows and generated SVG dish artwork. No emoji icons and no external images or fonts.
- Fully responsive from phone to desktop, with a sticky toolbar, cart drawer and modal dialogs.
- Arabic mode flips the whole layout to RTL, including the tracking timeline and charts labels.

## License

MIT. See [LICENSE](LICENSE).

Developed by Abdalmahmoud Adil Alnoor Suliman (عبدالمحمود عادل النور سليمان).

## Portfolio

Project page: [Restaurant Ordering Platform by Abdalmahmoud Adil Alnoor Suliman](https://abdalmahmoud-adil.pages.dev/en/projects/restaurant-ordering-platform/) · [Arabic project page](https://abdalmahmoud-adil.pages.dev/ar/projects/restaurant-ordering-platform/) · [Portfolio](https://abdalmahmoud-adil.pages.dev/en/)
