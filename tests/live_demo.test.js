/* Live demo logic tests. Developed by Abdalmahmoud Adil Alnoor Suliman.
   Run: node tests/live_demo.test.js */
"use strict";
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const app = require("../live-demo/app.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("ok - " + name); }

check("delivery fee applies under 150 SAR and is free above", () => {
  assert.strictEqual(app.calcPricing(100, "delivery", null, false, 0).deliveryFee, 15);
  assert.strictEqual(app.calcPricing(200, "delivery", null, false, 0).deliveryFee, 0);
  assert.strictEqual(app.calcPricing(50, "pickup", null, false, 0).deliveryFee, 0);
});
check("percent coupon and FREEDEL coupon", () => {
  const p = app.calcPricing(200, "delivery", { code: "WELCOME15", percent: 15 }, false, 0);
  assert.strictEqual(p.couponDiscount, 30);
  const f = app.calcPricing(100, "delivery", { code: "FREEDEL", amount: 15 }, false, 0);
  assert.strictEqual(f.deliveryFee, 0);
});
check("loyalty redemption capped at 20 percent", () => {
  const p = app.calcPricing(100, "pickup", null, true, 100000);
  assert.ok(p.pointsValue <= 20.01);
  assert.strictEqual(p.loyaltyEarned, Math.floor(p.total / 10));
});
check("VAT included portion", () => {
  const p = app.calcPricing(115, "pickup", null, false, 0);
  assert.strictEqual(p.vatIncluded, 15);
});
check("order status flow by type", () => {
  assert.strictEqual(app.nextStatus("received", "delivery"), "confirmed");
  assert.strictEqual(app.nextStatus("ready", "delivery"), "on-the-way");
  assert.strictEqual(app.nextStatus("ready", "pickup"), "completed");
  assert.strictEqual(app.nextStatus("delivered", "delivery"), null);
});
check("menu filtering and sorting", () => {
  const items = [
    { id: 1, name_en: "Kabsa", name_ar: "كبسة", desc_en: "rice", category_slug: "mains", price: 48, rating: 4.9, popular: 1, vegetarian: 0, available: 1 },
    { id: 2, name_en: "Salad", name_ar: "سلطة", desc_en: "fresh", category_slug: "salads", price: 30, rating: 4.5, popular: 0, vegetarian: 1, available: 1 },
    { id: 3, name_en: "Hidden", name_ar: "مخفي", desc_en: "", category_slug: "mains", price: 10, rating: 5, popular: 1, vegetarian: 1, available: 0 }
  ];
  assert.strictEqual(app.filterMenu(items, { category: "all", favorites: [] }).length, 2);
  assert.strictEqual(app.filterMenu(items, { query: "كبسة", favorites: [] }).length, 1);
  assert.strictEqual(app.filterMenu(items, { vegetarian: true, favorites: [] })[0].id, 2);
  assert.strictEqual(app.filterMenu(items, { sort: "price-low", favorites: [] })[0].id, 2);
  assert.strictEqual(app.filterMenu(items, { favoritesOnly: true, favorites: [1] })[0].id, 1);
});
check("analytics aggregation", () => {
  const orders = [
    { status: "delivered", total: 100, order_type: "delivery", created_at: "2026-12-20T20:00:00",
      items: [{ item_id: 1, name_en: "Kabsa", qty: 2, line_total: 96 }] },
    { status: "cancelled", total: 999, order_type: "pickup", created_at: "2026-12-20T12:00:00", items: [] }
  ];
  const a = app.analyticsFromOrders(orders, [{ id: 1, category_slug: "mains" }],
    [{ slug: "mains", name_en: "Mains", name_ar: "رئيسي" }]);
  assert.strictEqual(a.total_orders, 1);
  assert.strictEqual(a.revenue, 100);
  assert.strictEqual(a.top_dishes[0].qty, 2);
  assert.strictEqual(a.peak_hours.find(h => h.hour === 20).orders, 1);
});
check("Arabic and English strings both present, no em dash", () => {
  assert.ok(Object.keys(app.T.en).length > 80);
  assert.strictEqual(Object.keys(app.T.en).length, Object.keys(app.T.ar).length);
  for (const lang of ["en", "ar"]) for (const k in app.T[lang])
    assert.ok(!app.T[lang][k].includes("—"), lang + " " + k);
});
check("live demo is self contained with demo accounts and credit", () => {
  const root = path.join(__dirname, "..", "live-demo");
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const js = fs.readFileSync(path.join(root, "app.js"), "utf8");
  assert.ok(html.includes("Abdalmahmoud Adil Alnoor Suliman"));
  assert.ok(html.includes("عبدالمحمود عادل النور سليمان"));
  assert.ok(!/https?:\/\//.test(html), "no external CDN links");
  for (const email of ["customer@demo.sa", "kitchen@demo.sa", "manager@demo.sa"])
    assert.ok(js.includes(email), email);
  const seed = fs.readFileSync(path.join(root, "seed.js"), "utf8");
  assert.ok(seed.includes("Chicken Kabsa") && seed.includes("كبسة دجاج"));
});
console.log(passed + " live demo checks passed");
