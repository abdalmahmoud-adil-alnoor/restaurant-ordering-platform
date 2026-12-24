/* Restaurant Ordering Platform
   Developed by Abdalmahmoud Adil Alnoor Suliman / عبدالمحمود عادل النور سليمان
   Bilingual Arabic RTL and English. Works against the Python REST API, or fully
   offline in the browser with localStorage for the static live demo. */
(function () {
"use strict";
var MODE = (typeof window !== "undefined" && window.APP_MODE) || "local";
var STORE_KEY = "restaurantPlatformV1";

/* ---------------------------------------------------------- i18n */
var T = {
  en: {
    brand: "Saffron House", brandSub: "Restaurant Ordering Platform", cart: "Cart",
    signIn: "Sign in", signOut: "Sign out", home: "Menu", orders: "My orders",
    favorites: "Favorites", reserve: "Reservations", loyalty: "Loyalty and reviews",
    kitchen: "Kitchen", admin: "Manager",
    eyebrow: "Riyadh · Delivery, pickup and dine in",
    heroTitleA: "Order food worth", heroTitleB: "remembering",
    heroText: "A premium bilingual restaurant platform: a rich menu with modifiers, live order tracking, a kitchen display queue, table reservations with QR table ordering, loyalty points, offers and manager analytics.",
    browseMenu: "Browse the menu", bookTable: "Book a table",
    heroFloat: "average rating from demo guests",
    statDishes: "dishes on the menu", statOrders: "demo orders served",
    statRating: "average dish rating", statTime: "minutes average delivery",
    offersTitle: "Offers and coupons", offersSub: "Tap a code to apply it to your cart.",
    copyApply: "Apply code", menuTitle: "Explore the menu",
    menuSub: "Search, filter by category, and customise every dish with size, extras and spice level.",
    searchPh: "Search dishes, for example kabsa or pizza",
    vegOnly: "Vegetarian only", sortPopular: "Most popular", sortRating: "Highest rated",
    sortLow: "Price, low to high", sortHigh: "Price, high to low",
    all: "All", popular: "Popular", veg: "Vegetarian", add: "Add", sar: "SAR",
    minutes: "min", kcal: "kcal", reviewsWord: "reviews", noDishes: "No dishes match your filters yet.",
    yourOrder: "Your order", emptyCart: "Your cart is empty. Add something delicious from the menu.",
    subtotal: "Subtotal", discount: "Discount", deliveryFee: "Delivery fee", free: "Free",
    vat: "VAT included in prices", total: "Total", checkout: "Checkout",
    freeDelHint: "Add {x} SAR more for free delivery", freeDelDone: "You unlocked free delivery",
    couponPh: "Coupon code", apply: "Apply", couponApplied: "Coupon applied",
    usePoints: "Redeem loyalty points", pointsAvailable: "{x} points available, worth up to {y} SAR",
    delivery: "Delivery", pickup: "Pickup", dineIn: "Dine in",
    name: "Name", phone: "Phone", address: "Delivery address", addressPh: "District, street, building",
    table: "Table", notes: "Order notes", notesPh: "Less spicy, extra napkins, ring the bell",
    payment: "Payment", card: "Card", applePay: "Apple Pay", cash: "Cash",
    placeOrder: "Place order", signInFirst: "Sign in first so we can track your order and loyalty points.",
    oneClick: "One click demo accounts", demoNote: "Demo accounts for evaluation. No real payment is taken.",
    email: "Email", password: "Password", createAccount: "Create account",
    haveAccount: "Already have an account? Sign in", newHere: "New here? Create an account",
    customerRole: "Customer", kitchenRole: "Kitchen display", managerRole: "Manager and analytics",
    orderPlaced: "Order placed. The kitchen has it now.",
    trackTitle: "Live order tracking", eta: "Estimated time", orderCode: "Order",
    st_received: "Received", st_confirmed: "Confirmed", st_preparing: "Preparing",
    st_ready: "Ready", st_on_the_way: "On the way", st_delivered: "Delivered",
    st_completed: "Completed", st_cancelled: "Cancelled",
    cancelOrder: "Cancel order", reorder: "Order again", track: "Track", reviewDish: "Review a dish",
    noOrders: "No orders yet. Your first order will appear here with live tracking.",
    kitchenTitle: "Kitchen display queue", kitchenSub: "Advance each order as the kitchen works. Customers see the same status live.",
    advance: "Advance", queueEmpty: "Nothing in this column right now.",
    adminTitle: "Manager analytics", adminSub: "Sales, peak hours, top dishes and menu control from demo order history.",
    revenue: "Revenue", totalOrders: "Orders", avgOrder: "Average order", customers: "Customers",
    salesByDay: "Sales by day, SAR", peakHours: "Peak hours, orders", topDishes: "Top dishes",
    byCategory: "Sales by category", byType: "Orders by type", menuControl: "Menu control",
    available: "Available", unavailable: "Hidden", save: "Save",
    recentOrders: "Recent orders", dish: "Dish", price: "Price", status: "Status", type: "Type",
    reserveTitle: "Table reservations", reserveSub: "Reserve a table, or scan the table QR concept when you arrive and order from your seat.",
    date: "Date", time: "Time", guests: "Guests", area: "Area", occasion: "Occasion",
    occasionPh: "Birthday, family dinner, business lunch", reserveBtn: "Reserve table",
    myReservations: "Reservations", noReservations: "No reservations yet.",
    cancel: "Cancel", confirmed: "Confirmed", tablesTitle: "Tables and QR ordering",
    tablesSub: "Each table carries its own QR code. Guests scan it, the table number is attached to the order, and food arrives at the right seat.",
    seats: "seats", scanHint: "Scan to order at this table", orderHere: "Order at this table",
    loyaltyTitle: "Loyalty points", loyaltySub: "Earn 1 point for every 10 SAR. Redeem 100 points for 10 SAR, up to 20 percent of an order.",
    yourPoints: "your points", pointsValue: "worth {x} SAR at checkout",
    reviewsTitle: "Guest reviews", writeReview: "Write a review", chooseDish: "Choose a dish",
    yourRating: "Your rating", commentPh: "What did you think of the dish?", submitReview: "Publish review",
    notifications: "Notifications", noNotifications: "No notifications yet.", markRead: "Mark all read",
    favEmpty: "No favorites yet. Tap the heart on any dish to save it here.",
    addedToCart: "Added to your cart", removedFav: "Removed from favorites", savedFav: "Saved to favorites",
    reserved: "Table reserved. We look forward to seeing you.",
    reviewThanks: "Thank you, your review is published.",
    needKitchen: "Sign in with the kitchen demo account to open the display queue.",
    needManager: "Sign in with the manager demo account to open analytics.",
    qty: "Quantity", addToCart: "Add to cart", customise: "Customise your dish",
    welcome: "Welcome", signedOut: "Signed out. See you soon.",
    demoBadge: "Honest demo data", footText: "Premium restaurant ordering with kitchen display, table reservations, loyalty and live analytics. Demo data, prices in SAR include VAT.",
    developedBy: "Developed by", itemsWord: "items", pointsEarned: "You will earn {x} loyalty points",
    simulate: "Simulate kitchen progress", liveNote: "Status updates here as the kitchen advances your order."
  },
  ar: {
    brand: "بيت الزعفران", brandSub: "منصة طلبات المطاعم", cart: "السلة",
    signIn: "تسجيل الدخول", signOut: "تسجيل الخروج", home: "القائمة", orders: "طلباتي",
    favorites: "المفضلة", reserve: "الحجوزات", loyalty: "الولاء والتقييمات",
    kitchen: "المطبخ", admin: "المدير",
    eyebrow: "الرياض · توصيل واستلام وتناول في المطعم",
    heroTitleA: "اطلب طعاما يستحق", heroTitleB: "أن تتذكره",
    heroText: "منصة مطاعم فاخرة بالعربية والإنجليزية: قائمة غنية مع الإضافات، تتبع مباشر للطلب، شاشة مطبخ، حجز طاولات مع طلب عبر رمز الطاولة، نقاط ولاء، عروض وتحليلات للمدير.",
    browseMenu: "تصفح القائمة", bookTable: "احجز طاولة",
    heroFloat: "متوسط تقييم ضيوف النسخة التجريبية",
    statDishes: "طبق في القائمة", statOrders: "طلب تجريبي تم تقديمه",
    statRating: "متوسط تقييم الأطباق", statTime: "دقيقة متوسط التوصيل",
    offersTitle: "العروض والكوبونات", offersSub: "اضغط على الكود لتطبيقه على سلتك.",
    copyApply: "تطبيق الكود", menuTitle: "استكشف القائمة",
    menuSub: "ابحث وصنف حسب الفئة وخصص كل طبق بالحجم والإضافات ودرجة الحرارة.",
    searchPh: "ابحث عن طبق، مثال كبسة أو بيتزا",
    vegOnly: "نباتي فقط", sortPopular: "الأكثر طلبا", sortRating: "الأعلى تقييما",
    sortLow: "السعر من الأقل", sortHigh: "السعر من الأعلى",
    all: "الكل", popular: "الأكثر طلبا", veg: "نباتي", add: "أضف", sar: "ر.س",
    minutes: "دقيقة", kcal: "سعرة", reviewsWord: "تقييم", noDishes: "لا توجد أطباق مطابقة لاختياراتك بعد.",
    yourOrder: "طلبك", emptyCart: "سلتك فارغة. أضف شيئا لذيذا من القائمة.",
    subtotal: "المجموع الفرعي", discount: "الخصم", deliveryFee: "رسوم التوصيل", free: "مجاني",
    vat: "الضريبة مشمولة في الأسعار", total: "الإجمالي", checkout: "إتمام الطلب",
    freeDelHint: "أضف {x} ر.س لتحصل على توصيل مجاني", freeDelDone: "حصلت على توصيل مجاني",
    couponPh: "كود الكوبون", apply: "تطبيق", couponApplied: "تم تطبيق الكوبون",
    usePoints: "استبدال نقاط الولاء", pointsAvailable: "{x} نقطة متاحة، بقيمة تصل إلى {y} ر.س",
    delivery: "توصيل", pickup: "استلام", dineIn: "في المطعم",
    name: "الاسم", phone: "الجوال", address: "عنوان التوصيل", addressPh: "الحي، الشارع، المبنى",
    table: "الطاولة", notes: "ملاحظات الطلب", notesPh: "حرارة أقل، مناديل إضافية، اقرع الجرس",
    payment: "الدفع", card: "بطاقة", applePay: "آبل باي", cash: "نقدا",
    placeOrder: "تأكيد الطلب", signInFirst: "سجل الدخول أولا حتى نتتبع طلبك ونقاط ولائك.",
    oneClick: "حسابات تجريبية بنقرة واحدة", demoNote: "حسابات تجريبية للتقييم. لا يتم أخذ أي دفع حقيقي.",
    email: "البريد الإلكتروني", password: "كلمة المرور", createAccount: "إنشاء حساب",
    haveAccount: "لديك حساب؟ سجل الدخول", newHere: "جديد هنا؟ أنشئ حسابا",
    customerRole: "عميل", kitchenRole: "شاشة المطبخ", managerRole: "المدير والتحليلات",
    orderPlaced: "تم استلام الطلب. المطبخ يعمل عليه الآن.",
    trackTitle: "تتبع الطلب مباشرة", eta: "الوقت المتوقع", orderCode: "طلب",
    st_received: "تم الاستلام", st_confirmed: "تم التأكيد", st_preparing: "قيد التحضير",
    st_ready: "جاهز", st_on_the_way: "في الطريق", st_delivered: "تم التوصيل",
    st_completed: "اكتمل", st_cancelled: "ملغي",
    cancelOrder: "إلغاء الطلب", reorder: "اطلب مرة أخرى", track: "تتبع", reviewDish: "قيّم طبقا",
    noOrders: "لا توجد طلبات بعد. سيظهر طلبك الأول هنا مع التتبع المباشر.",
    kitchenTitle: "قائمة شاشة المطبخ", kitchenSub: "قدّم كل طلب مع عمل المطبخ. يرى العملاء نفس الحالة مباشرة.",
    advance: "تقديم", queueEmpty: "لا شيء في هذا العمود الآن.",
    adminTitle: "تحليلات المدير", adminSub: "المبيعات وساعات الذروة وأفضل الأطباق والتحكم بالقائمة من سجل الطلبات التجريبي.",
    revenue: "الإيرادات", totalOrders: "الطلبات", avgOrder: "متوسط الطلب", customers: "العملاء",
    salesByDay: "المبيعات باليوم، ر.س", peakHours: "ساعات الذروة، طلبات", topDishes: "أفضل الأطباق",
    byCategory: "المبيعات حسب الفئة", byType: "الطلبات حسب النوع", menuControl: "التحكم بالقائمة",
    available: "متاح", unavailable: "مخفي", save: "حفظ",
    recentOrders: "أحدث الطلبات", dish: "الطبق", price: "السعر", status: "الحالة", type: "النوع",
    reserveTitle: "حجز الطاولات", reserveSub: "احجز طاولة، أو امسح رمز الطاولة عند وصولك واطلب من مقعدك.",
    date: "التاريخ", time: "الوقت", guests: "الضيوف", area: "المنطقة", occasion: "المناسبة",
    occasionPh: "عيد ميلاد، عشاء عائلي، غداء عمل", reserveBtn: "حجز الطاولة",
    myReservations: "الحجوزات", noReservations: "لا توجد حجوزات بعد.",
    cancel: "إلغاء", confirmed: "مؤكد", tablesTitle: "الطاولات والطلب بالرمز",
    tablesSub: "لكل طاولة رمزها الخاص. يمسحه الضيف فيرتبط رقم الطاولة بالطلب ويصل الطعام إلى المقعد الصحيح.",
    seats: "مقاعد", scanHint: "امسح للطلب من هذه الطاولة", orderHere: "اطلب من هذه الطاولة",
    loyaltyTitle: "نقاط الولاء", loyaltySub: "اكسب نقطة مقابل كل 10 ر.س. استبدل 100 نقطة مقابل 10 ر.س حتى 20 بالمئة من الطلب.",
    yourPoints: "نقاطك", pointsValue: "بقيمة {x} ر.س عند الدفع",
    reviewsTitle: "تقييمات الضيوف", writeReview: "اكتب تقييما", chooseDish: "اختر طبقا",
    yourRating: "تقييمك", commentPh: "ما رأيك في الطبق؟", submitReview: "نشر التقييم",
    notifications: "الإشعارات", noNotifications: "لا توجد إشعارات بعد.", markRead: "تعليم الكل كمقروء",
    favEmpty: "لا توجد مفضلة بعد. اضغط القلب على أي طبق لحفظه هنا.",
    addedToCart: "تمت الإضافة إلى السلة", removedFav: "أزيل من المفضلة", savedFav: "حفظ في المفضلة",
    reserved: "تم حجز الطاولة. نتطلع لرؤيتك.",
    reviewThanks: "شكرا لك، تم نشر تقييمك.",
    needKitchen: "سجل الدخول بحساب المطبخ التجريبي لفتح قائمة الشاشة.",
    needManager: "سجل الدخول بحساب المدير التجريبي لفتح التحليلات.",
    qty: "الكمية", addToCart: "أضف إلى السلة", customise: "خصص طبقك",
    welcome: "مرحبا", signedOut: "تم تسجيل الخروج. نراك قريبا.",
    demoBadge: "بيانات تجريبية صادقة", footText: "طلبات مطاعم فاخرة مع شاشة مطبخ وحجز طاولات وولاء وتحليلات مباشرة. بيانات تجريبية، والأسعار بالريال تشمل الضريبة.",
    developedBy: "تطوير", itemsWord: "عنصر", pointsEarned: "ستكسب {x} نقطة ولاء",
    simulate: "محاكاة تقدم المطبخ", liveNote: "تتحدث الحالة هنا كلما قدّم المطبخ طلبك."
  }
};

/* ---------------------------------------------------------- pure helpers */
function round2(n) { return Math.round(n * 100) / 100; }
function formatSAR(n, lang) {
  var v = Number(n || 0).toLocaleString(lang === "ar" ? "ar-SA" : "en-US",
    { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  return v + " " + (lang === "ar" ? "ر.س" : "SAR");
}
var FLOW = ["received", "confirmed", "preparing", "ready", "on-the-way", "delivered"];
function nextStatus(status, orderType) {
  if (status === "ready" && orderType !== "delivery") return "completed";
  var i = FLOW.indexOf(status);
  return i >= 0 && i < FLOW.length - 1 ? FLOW[i + 1] : null;
}
function calcPricing(subtotal, orderType, coupon, usePoints, userPoints) {
  var discount = 0;
  if (coupon) discount = coupon.percent ? round2(subtotal * coupon.percent / 100)
    : Math.min(coupon.amount || 0, subtotal);
  var fee = orderType === "delivery" && (subtotal - discount) < 150 ? 15 : 0;
  if (coupon && coupon.code === "FREEDEL") fee = 0;
  var pointsValue = 0, pointsUsed = 0;
  if (usePoints && userPoints > 0) {
    pointsValue = Math.min(round2(userPoints * 0.10), round2((subtotal - discount) * 0.20));
    pointsUsed = Math.round(pointsValue / 0.10);
  }
  var total = round2(Math.max(subtotal - discount - pointsValue, 0) + fee);
  return { subtotal: round2(subtotal), discount: round2(discount + pointsValue),
    couponDiscount: discount, pointsValue: pointsValue, pointsUsed: pointsUsed,
    deliveryFee: fee, vatIncluded: round2(total * 15 / 115), total: total,
    loyaltyEarned: Math.floor(total / 10) };
}
function filterMenu(items, opts) {
  var q = (opts.query || "").toLowerCase();
  var out = items.filter(function (it) {
    if (opts.onlyAvailable !== false && !it.available) return false;
    if (opts.category && opts.category !== "all" && it.category_slug !== opts.category) return false;
    if (opts.vegetarian && !it.vegetarian) return false;
    if (opts.favoritesOnly && opts.favorites.indexOf(it.id) < 0) return false;
    if (q && (it.name_en + " " + it.name_ar + " " + it.desc_en).toLowerCase().indexOf(q) < 0) return false;
    return true;
  });
  if (opts.sort === "price-low") out.sort(function (a, b) { return a.price - b.price; });
  else if (opts.sort === "price-high") out.sort(function (a, b) { return b.price - a.price; });
  else if (opts.sort === "rating") out.sort(function (a, b) { return b.rating - a.rating; });
  else out.sort(function (a, b) { return (b.popular - a.popular) || (b.rating - a.rating); });
  return out;
}
function analyticsFromOrders(orders, items, categories) {
  var live = orders.filter(function (o) { return o.status !== "cancelled"; });
  var revenue = round2(live.reduce(function (s, o) { return s + o.total; }, 0));
  var byDay = {}, byHour = {}, byType = {}, dishQty = {}, dishRev = {}, catRev = {};
  var itemCat = {}; items.forEach(function (i) { itemCat[i.id] = i.category_slug; });
  live.forEach(function (o) {
    var d = String(o.created_at).slice(0, 10), h = Number(String(o.created_at).slice(11, 13));
    byDay[d] = round2((byDay[d] || 0) + o.total);
    byHour[h] = (byHour[h] || 0) + 1;
    byType[o.order_type] = (byType[o.order_type] || 0) + 1;
    (o.items || []).forEach(function (li) {
      dishQty[li.name_en] = (dishQty[li.name_en] || 0) + li.qty;
      dishRev[li.name_en] = round2((dishRev[li.name_en] || 0) + li.line_total);
      var slug = itemCat[li.item_id];
      if (slug) catRev[slug] = round2((catRev[slug] || 0) + li.line_total);
    });
  });
  var days = Object.keys(byDay).sort().slice(-14);
  return {
    total_orders: live.length, revenue: revenue,
    average_order: live.length ? round2(revenue / live.length) : 0,
    sales_by_day: days.map(function (d) { return { date: d, revenue: byDay[d] }; }),
    peak_hours: Array.apply(null, { length: 14 }).map(function (_, i) {
      return { hour: i + 10, orders: byHour[i + 10] || 0 }; }),
    orders_by_type: byType,
    top_dishes: Object.keys(dishQty).map(function (n) {
      return { name_en: n, qty: dishQty[n], revenue: dishRev[n] }; })
      .sort(function (a, b) { return b.qty - a.qty; }).slice(0, 8),
    sales_by_category: categories.map(function (c) {
      return { name_en: c.name_en, name_ar: c.name_ar, revenue: catRev[c.slug] || 0 }; })
      .sort(function (a, b) { return b.revenue - a.revenue; })
  };
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { calcPricing: calcPricing, filterMenu: filterMenu, nextStatus: nextStatus,
    analyticsFromOrders: analyticsFromOrders, formatSAR: formatSAR, T: T };
}
if (typeof document === "undefined") return;

/* ---------------------------------------------------------- state */
var S = {
  lang: localStorage.getItem("restaurantLang") || "en",
  view: "home", user: null, token: localStorage.getItem("restaurantToken") || "",
  categories: [], items: [], coupons: [], tables: [], favorites: [],
  orders: [], reservations: [], reviews: [], notifications: [], analytics: null,
  cart: [], category: "all", query: "", vegetarian: false, sort: "popular",
  coupon: null, usePoints: false, orderType: "delivery", tableNumber: 4,
  payment: "card", checkoutStep: false, trackingId: null, reviewRating: 5
};
function t(key, vars) {
  var s = (T[S.lang] && T[S.lang][key]) || T.en[key] || key;
  if (vars) Object.keys(vars).forEach(function (k) { s = s.replace("{" + k + "}", vars[k]); });
  return s;
}
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
}
function nameOf(obj) { return S.lang === "ar" ? (obj.name_ar || obj.name_en) : obj.name_en; }
function descOf(obj) { return S.lang === "ar" ? (obj.desc_ar || obj.desc_en) : obj.desc_en; }
function money(n) { return formatSAR(n, S.lang); }
function toast(msg) {
  var el = document.getElementById("toast");
  el.textContent = msg; el.hidden = false;
  clearTimeout(toast._h); toast._h = setTimeout(function () { el.hidden = true; }, 3400);
}

/* ---------------------------------------------------------- local demo DB */
function seededRandom(seed) {
  return function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
}
function freshLocalDb() {
  var seed = window.SEED_DATA;
  var db = {
    users: [
      { id: 1, name: "Demo Customer", email: "customer@demo.sa", phone: "0500000001", password: "customer123", role: "customer", loyalty_points: 420 },
      { id: 2, name: "Demo Kitchen", email: "kitchen@demo.sa", phone: "0500000002", password: "kitchen123", role: "kitchen", loyalty_points: 0 },
      { id: 3, name: "Demo Manager", email: "manager@demo.sa", phone: "0500000003", password: "manager123", role: "manager", loyalty_points: 0 }
    ],
    items: JSON.parse(JSON.stringify(seed.items)),
    favorites: { 1: [3, 5, 6, 12, 29] },
    orders: [], reservations: [], reviews: [], notifications: [], nextOrder: 1085, nextId: 500
  };
  var rng = seededRandom(20261221);
  var names = ["Sara A.", "Mohammed K.", "Noura S.", "Khalid R.", "Lama H.", "Fahad M.", "Reem T.", "Omar B."];
  var now = new Date(), no = 1000;
  for (var day = 13; day >= 0; day--) {
    var count = 5 + Math.floor(rng() * 5);
    for (var k = 0; k < count; k++) {
      no++;
      var hour = [12, 13, 13, 14, 18, 19, 19, 20, 20, 21, 22][Math.floor(rng() * 11)];
      var when = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day, hour, Math.floor(rng() * 59));
      var lines = [], subtotal = 0, used = {};
      var lineCount = 1 + Math.floor(rng() * 4);
      for (var j = 0; j < lineCount; j++) {
        var item = db.items[Math.floor(rng() * db.items.length)];
        if (used[item.id]) continue; used[item.id] = 1;
        var qty = 1 + Math.floor(rng() * 3);
        lines.push({ item_id: item.id, name_en: item.name_en, name_ar: item.name_ar, qty: qty,
          unit_price: item.price, modifiers: [], line_total: round2(item.price * qty) });
        subtotal += item.price * qty;
      }
      var type = ["delivery", "delivery", "pickup", "dine-in"][Math.floor(rng() * 4)];
      var fee = type === "delivery" && subtotal < 150 ? 15 : 0;
      var discount = rng() < 0.25 ? round2(subtotal * 0.1) : 0;
      var total = round2(subtotal - discount + fee);
      var status = day > 0 ? ["delivered", "delivered", "completed"][Math.floor(rng() * 3)]
        : ["received", "preparing", "ready", "delivered"][Math.floor(rng() * 4)];
      db.orders.push({ id: no, code: "ORD-" + no, user_id: rng() < 0.4 ? 1 : null,
        customer_name: names[Math.floor(rng() * names.length)], phone: "0500000000",
        order_type: type, table_number: type === "dine-in" ? 1 + Math.floor(rng() * 12) : null,
        address: type === "delivery" ? "Riyadh demo address" : "", status: status,
        payment: ["card", "apple-pay", "cash"][Math.floor(rng() * 3)],
        subtotal: round2(subtotal), discount: discount, delivery_fee: fee,
        vat_included: round2(total * 15 / 115), total: total,
        loyalty_earned: Math.floor(total / 10), loyalty_used: 0, coupon_code: "", notes: "",
        eta_minutes: type === "delivery" ? 40 : 20,
        created_at: when.toISOString().slice(0, 19), items: lines,
        history: [{ status: status, created_at: when.toISOString().slice(0, 19) }] });
    }
  }
  var texts = [[5, "Excellent flavour and the food arrived hot."],
    [5, "Best version of this dish I have had in Riyadh."],
    [4, "Very good, generous portion and fresh ingredients."],
    [5, "Family favourite, we order it every weekend."],
    [4, "Tasty and well packed, will order again."]];
  for (var r = 0; r < 9; r++) {
    var it = db.items[r * 4];
    db.reviews.push({ id: r + 1, item_id: it.id, name_en: it.name_en, name_ar: it.name_ar,
      author: names[r % names.length], rating: texts[r % 5][0], comment: texts[r % 5][1],
      created_at: new Date(now - r * 864e5).toISOString().slice(0, 19) });
  }
  for (var v = 0; v < 4; v++) {
    var d = new Date(now.getTime() + v * 864e5);
    db.reservations.push({ id: v + 1, user_id: 1, name: names[v], phone: "0500000000",
      date: d.toISOString().slice(0, 10), time: ["19:00", "20:30", "13:00", "21:00"][v],
      guests: 2 + v, table_number: v + 2, area_en: seed.tables[v].area_en,
      occasion: ["Family dinner", "Birthday", "Business lunch", ""][v], status: "confirmed" });
  }
  db.notifications = [
    { id: 1, user_id: 1, title_en: "Welcome offer unlocked", title_ar: "تم تفعيل عرض الترحيب", body_en: "Use WELCOME15 for 15 percent off.", body_ar: "استخدم WELCOME15 لخصم 15 بالمئة.", is_read: 0 },
    { id: 2, user_id: 1, title_en: "Loyalty points updated", title_ar: "تم تحديث نقاط الولاء", body_en: "You have 420 points ready to redeem.", body_ar: "لديك 420 نقطة جاهزة للاستبدال.", is_read: 0 },
    { id: 3, user_id: 1, title_en: "New seasonal dishes", title_ar: "أطباق موسمية جديدة", body_en: "Try the new date pudding and kunafa.", body_ar: "جرب بودينغ التمر والكنافة الجديدين.", is_read: 0 }
  ];
  return db;
}
function localDb() {
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (raw) { var db = JSON.parse(raw); if (db && db.items && db.items.length) return db; }
  } catch (e) { /* fall through to fresh seed */ }
  var fresh = freshLocalDb();
  saveLocal(fresh);
  return fresh;
}
function saveLocal(db) { try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); } catch (e) {} }
function notifyLocal(db, userId, ten, tar, ben, bar) {
  if (!userId) return;
  db.notifications.unshift({ id: ++db.nextId, user_id: userId, title_en: ten, title_ar: tar,
    body_en: ben || "", body_ar: bar || "", is_read: 0 });
}

/* ---------------------------------------------------------- data layer */
function api(path, opts) {
  opts = opts || {};
  return fetch(path, { method: opts.method || "GET",
    headers: { "Content-Type": "application/json",
      "Authorization": S.token ? "Bearer " + S.token : "" },
    body: opts.body ? JSON.stringify(opts.body) : undefined
  }).then(function (res) {
    return res.json().then(function (data) {
      if (!res.ok) throw new Error(data.error || "Request failed");
      return data;
    });
  });
}
function loadCatalog() {
  if (MODE === "api") {
    return Promise.all([api("/api/categories"), api("/api/menu?all=1"),
      api("/api/offers"), api("/api/tables"), api("/api/reviews")]).then(function (r) {
      S.categories = r[0].categories; S.items = r[1].items;
      S.coupons = r[2].coupons; S.tables = r[3].tables; S.reviews = r[4].reviews;
    });
  }
  var db = localDb(), seed = window.SEED_DATA;
  S.categories = seed.categories; S.items = db.items;
  S.coupons = seed.coupons; S.tables = seed.tables; S.reviews = db.reviews;
  return Promise.resolve();
}
function loadUserData() {
  if (!S.user) { S.favorites = []; S.orders = []; S.notifications = []; S.reservations = []; return Promise.resolve(); }
  if (MODE === "api") {
    var scope = S.user.role === "customer" ? "mine" : "all";
    return Promise.all([
      api("/api/favorites").catch(function () { return { favorites: [] }; }),
      api("/api/orders?scope=" + scope).catch(function () { return { orders: [] }; }),
      api("/api/notifications").catch(function () { return { notifications: [] }; }),
      api("/api/reservations").catch(function () { return { reservations: [] }; })
    ]).then(function (r) {
      S.favorites = r[0].favorites; S.orders = r[1].orders;
      S.notifications = r[2].notifications; S.reservations = r[3].reservations;
    });
  }
  var db = localDb();
  S.favorites = db.favorites[S.user.id] || [];
  S.orders = (S.user.role === "customer"
    ? db.orders.filter(function (o) { return o.user_id === S.user.id; })
    : db.orders.slice()).sort(function (a, b) { return b.id - a.id; });
  S.notifications = db.notifications.filter(function (n) { return n.user_id === S.user.id; });
  S.reservations = (S.user.role === "manager" ? db.reservations
    : db.reservations.filter(function (r) { return r.user_id === S.user.id; }))
    .filter(function (r) { return r.status === "confirmed"; });
  return Promise.resolve();
}
function refresh() { return loadCatalog().then(loadUserData).then(render); }
function doLogin(email, password) {
  if (MODE === "api") {
    return api("/api/auth/login", { method: "POST", body: { email: email, password: password } })
      .then(function (r) { S.token = r.token; S.user = r.user;
        localStorage.setItem("restaurantToken", S.token); });
  }
  var db = localDb();
  var user = db.users.filter(function (u) { return u.email === email && u.password === password; })[0];
  if (!user) return Promise.reject(new Error(S.lang === "ar" ? "بيانات الدخول غير صحيحة" : "Invalid email or password"));
  S.user = { id: user.id, name: user.name, email: user.email, phone: user.phone,
    role: user.role, loyalty_points: user.loyalty_points };
  return Promise.resolve();
}
function doRegister(name, email, password, phone) {
  if (MODE === "api") {
    return api("/api/auth/register", { method: "POST",
      body: { name: name, email: email, password: password, phone: phone } })
      .then(function (r) { S.token = r.token; S.user = r.user;
        localStorage.setItem("restaurantToken", S.token); });
  }
  var db = localDb();
  if (db.users.some(function (u) { return u.email === email; }))
    return Promise.reject(new Error("An account with this email already exists"));
  var user = { id: ++db.nextId, name: name, email: email, phone: phone, password: password,
    role: "customer", loyalty_points: 50 };
  db.users.push(user); saveLocal(db);
  S.user = { id: user.id, name: name, email: email, phone: phone, role: "customer", loyalty_points: 50 };
  return Promise.resolve();
}
function doLogout() {
  if (MODE === "api" && S.token) api("/api/auth/logout", { method: "POST", body: {} }).catch(function () {});
  S.user = null; S.token = ""; localStorage.removeItem("restaurantToken");
  S.view = "home"; refresh(); toast(t("signedOut"));
}

/* ---------------------------------------------------------- cart and orders */
function cartSubtotal() {
  return round2(S.cart.reduce(function (s, l) { return s + l.unitPrice * l.qty; }, 0));
}
function cartCount() { return S.cart.reduce(function (s, l) { return s + l.qty; }, 0); }
function pricing() {
  return calcPricing(cartSubtotal(), S.orderType, S.coupon, S.usePoints,
    S.user ? S.user.loyalty_points : 0);
}
function addToCart(item, mods, qty) {
  var key = item.id + ":" + mods.map(function (m) { return m.id; }).sort().join(",");
  var unit = round2(item.price + mods.reduce(function (s, m) { return s + m.price; }, 0));
  var line = S.cart.filter(function (l) { return l.key === key; })[0];
  if (line) line.qty += qty;
  else S.cart.push({ key: key, item_id: item.id, name_en: item.name_en, name_ar: item.name_ar,
    qty: qty, unitPrice: unit, modifiers: mods });
  updateChrome(); toast(t("addedToCart") + ": " + nameOf(item));
}
function placeOrder(form) {
  var payload = { order_type: S.orderType, payment: S.payment, name: form.name,
    phone: form.phone, address: form.address, table_number: S.orderType === "dine-in" ? S.tableNumber : null,
    notes: form.notes, coupon_code: S.coupon ? S.coupon.code : "",
    loyalty_points: S.usePoints && S.user ? S.user.loyalty_points : 0,
    items: S.cart.map(function (l) { return { item_id: l.item_id, qty: l.qty,
      modifier_ids: l.modifiers.map(function (m) { return m.id; }) }; }) };
  if (MODE === "api") {
    return api("/api/orders", { method: "POST", body: payload }).then(function (r) { return r.order; });
  }
  var db = localDb(), p = pricing(), now = new Date();
  var order = { id: db.nextOrder, code: "ORD-" + db.nextOrder, user_id: S.user.id,
    customer_name: form.name || S.user.name, phone: form.phone, order_type: S.orderType,
    table_number: payload.table_number, address: form.address, status: "received",
    payment: S.payment, subtotal: p.subtotal, discount: p.discount, delivery_fee: p.deliveryFee,
    vat_included: p.vatIncluded, total: p.total, loyalty_earned: p.loyaltyEarned,
    loyalty_used: p.pointsUsed, coupon_code: payload.coupon_code, notes: form.notes,
    eta_minutes: S.orderType === "delivery" ? 40 : S.orderType === "pickup" ? 20 : 15,
    created_at: now.toISOString().slice(0, 19),
    items: S.cart.map(function (l) { return { item_id: l.item_id, name_en: l.name_en,
      name_ar: l.name_ar, qty: l.qty, unit_price: l.unitPrice, modifiers: l.modifiers,
      line_total: round2(l.unitPrice * l.qty) }; }),
    history: [{ status: "received", created_at: now.toISOString().slice(0, 19) }] };
  db.nextOrder++;
  db.orders.unshift(order);
  var user = db.users.filter(function (u) { return u.id === S.user.id; })[0];
  user.loyalty_points = user.loyalty_points - p.pointsUsed + p.loyaltyEarned;
  S.user.loyalty_points = user.loyalty_points;
  notifyLocal(db, S.user.id, "Order received", "تم استلام الطلب",
    "Order " + order.code + " is with the kitchen.", "الطلب " + order.code + " لدى المطبخ.");
  saveLocal(db);
  return Promise.resolve(order);
}
function advanceOrder(order) {
  var next = nextStatus(order.status, order.order_type);
  if (!next) return Promise.resolve(order);
  if (MODE === "api") {
    return api("/api/orders/" + order.id + "/status", { method: "POST", body: { status: next } })
      .then(function (r) { return r.order; });
  }
  var db = localDb();
  var target = db.orders.filter(function (o) { return o.id === order.id; })[0];
  if (target) {
    target.status = next;
    target.history = target.history || [];
    target.history.push({ status: next, created_at: new Date().toISOString().slice(0, 19) });
    var labels = { confirmed: ["Order confirmed", "تم تأكيد الطلب"],
      preparing: ["Your food is being prepared", "يتم تحضير طعامك"],
      ready: ["Order is ready", "الطلب جاهز"], "on-the-way": ["Order is on the way", "الطلب في الطريق"],
      delivered: ["Order delivered", "تم توصيل الطلب"], completed: ["Order completed", "اكتمل الطلب"] };
    if (labels[next]) notifyLocal(db, target.user_id, labels[next][0], labels[next][1],
      "Order " + target.code, "الطلب " + target.code);
    saveLocal(db);
  }
  return Promise.resolve(target || order);
}
function cancelOrder(order) {
  if (MODE === "api") {
    return api("/api/orders/" + order.id + "/status", { method: "POST", body: { status: "cancelled" } });
  }
  var db = localDb();
  var target = db.orders.filter(function (o) { return o.id === order.id; })[0];
  if (target) { target.status = "cancelled"; saveLocal(db); }
  return Promise.resolve();
}
function toggleFavorite(itemId) {
  if (!S.user) { openAuth(); return; }
  if (MODE === "api") {
    api("/api/favorites", { method: "POST", body: { item_id: itemId } }).then(refresh)
      .catch(function (e) { toast(e.message); });
    return;
  }
  var db = localDb();
  var list = db.favorites[S.user.id] || (db.favorites[S.user.id] = []);
  var i = list.indexOf(itemId);
  if (i >= 0) { list.splice(i, 1); toast(t("removedFav")); }
  else { list.push(itemId); toast(t("savedFav")); }
  saveLocal(db); loadUserData().then(render);
}

/* ---------------------------------------------------------- SVG art, no emoji */
function dishArt(item, big) {
  var h = item.hue || 28, h2 = (h + 38) % 360;
  var gid = "g" + item.id + (big ? "b" : "") + Math.floor(Math.random() * 1e6);
  var plate = '<ellipse cx="160" cy="118" rx="104" ry="34" fill="rgba(0,0,0,.35)"/>' +
    '<ellipse cx="160" cy="108" rx="104" ry="36" fill="#f3e7d3"/>' +
    '<ellipse cx="160" cy="106" rx="80" ry="27" fill="#e7d7bd"/>';
  var food = "";
  if (item.shape === "pizza") {
    food = '<circle cx="160" cy="92" r="62" fill="hsl(' + h + ',72%,52%)"/>' +
      '<circle cx="160" cy="92" r="52" fill="hsl(' + h2 + ',82%,60%)"/>' +
      [0, 60, 120, 180, 240, 300].map(function (a) {
        var x = 160 + 34 * Math.cos(a * Math.PI / 180), y = 92 + 34 * Math.sin(a * Math.PI / 180);
        return '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="11" fill="hsl(4,66%,42%)"/>';
      }).join("") + '<circle cx="160" cy="92" r="9" fill="hsl(120,34%,36%)"/>';
    plate = '<ellipse cx="160" cy="150" rx="96" ry="20" fill="rgba(0,0,0,.35)"/>';
  } else if (item.shape === "cup") {
    food = '<path d="M118 52h84l-8 92a10 10 0 0 1-10 9h-48a10 10 0 0 1-10-9Z" fill="url(#' + gid + ')"/>' +
      '<ellipse cx="160" cy="52" rx="42" ry="9" fill="hsl(' + h2 + ',70%,72%)"/>' +
      '<path d="M202 72c20 2 24 26 4 36" fill="none" stroke="hsl(' + h + ',60%,46%)" stroke-width="9"/>' +
      '<path d="M142 34c-5-8 5-12 0-20M168 34c-5-8 5-12 0-20" fill="none" stroke="rgba(247,239,228,.65)" stroke-width="4" stroke-linecap="round"/>';
    plate = '<ellipse cx="160" cy="156" rx="76" ry="14" fill="rgba(0,0,0,.35)"/>';
  } else if (item.shape === "wrap") {
    food = '<path d="M84 118c10-34 44-58 84-58 34 0 62 18 72 44-22 16-52 24-82 24-30 0-56-4-74-10Z" fill="url(#' + gid + ')"/>' +
      '<path d="M104 104c18-22 46-34 76-32M120 118c20-16 48-24 76-20" fill="none" stroke="rgba(90,50,20,.45)" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="206" cy="82" r="13" fill="hsl(96,42%,44%)"/><circle cx="226" cy="96" r="10" fill="hsl(8,70%,52%)"/>';
  } else if (item.shape === "bowl") {
    food = '<path d="M78 84h164c-4 40-34 66-82 66S82 124 78 84Z" fill="url(#' + gid + ')"/>' +
      '<ellipse cx="160" cy="84" rx="82" ry="17" fill="hsl(' + h2 + ',78%,58%)"/>' +
      '<circle cx="126" cy="82" r="10" fill="hsl(110,40%,42%)"/><circle cx="168" cy="78" r="12" fill="hsl(16,76%,52%)"/>' +
      '<circle cx="198" cy="84" r="8" fill="hsl(46,88%,62%)"/>' +
      '<path d="M138 58c-5-8 5-12 0-20M172 58c-5-8 5-12 0-20" fill="none" stroke="rgba(247,239,228,.6)" stroke-width="4" stroke-linecap="round"/>';
    plate = '<ellipse cx="160" cy="154" rx="82" ry="14" fill="rgba(0,0,0,.35)"/>';
  } else {
    food = '<ellipse cx="160" cy="102" rx="72" ry="24" fill="url(#' + gid + ')"/>' +
      '<ellipse cx="132" cy="94" rx="34" ry="15" fill="hsl(' + h2 + ',76%,56%)"/>' +
      '<ellipse cx="190" cy="96" rx="30" ry="14" fill="hsl(' + ((h + 70) % 360) + ',52%,46%)"/>' +
      '<circle cx="116" cy="88" r="8" fill="hsl(8,72%,52%)"/><circle cx="206" cy="86" r="8" fill="hsl(110,40%,42%)"/>' +
      '<circle cx="162" cy="84" r="7" fill="hsl(48,90%,64%)"/>' +
      '<path d="M140 70c-5-8 5-12 0-20M178 70c-5-8 5-12 0-20" fill="none" stroke="rgba(247,239,228,.55)" stroke-width="4" stroke-linecap="round"/>';
  }
  return '<svg class="dish" viewBox="0 0 320 180" role="img" aria-label="' + esc(nameOf(item)) + '">' +
    '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="hsl(' + h2 + ',80%,60%)"/><stop offset="1" stop-color="hsl(' + h + ',72%,42%)"/>' +
    '</linearGradient></defs>' + plate + food + '</svg>';
}
function qrSvg(code) {
  var hash = 0, cells = "";
  for (var i = 0; i < code.length; i++) hash = (hash * 31 + code.charCodeAt(i)) >>> 0;
  var rng = seededRandom(hash || 7);
  for (var y = 0; y < 15; y++) for (var x = 0; x < 15; x++) {
    var corner = (x < 4 && y < 4) || (x > 10 && y < 4) || (x < 4 && y > 10);
    var on = corner ? (x === 0 || x === 3 || x === 11 || x === 14 || y === 0 || y === 3 || y === 11 || y === 14 || (x > 0 && x < 3 && y > 0 && y < 3) || (x > 11 && x < 14 && y > 0 && y < 3) || (x > 0 && x < 3 && y > 11 && y < 14)) : rng() > 0.52;
    if (on) cells += '<rect x="' + x * 6 + '" y="' + y * 6 + '" width="6" height="6" fill="#241a11"/>';
  }
  return '<svg viewBox="0 0 90 90" aria-label="' + esc(code) + '">' + cells + '</svg>';
}
function starsHtml(rating) {
  var full = Math.round(rating), out = '<span class="stars" aria-hidden="true">';
  for (var i = 1; i <= 5; i++) out += '<span class="star-static" style="opacity:' + (i <= full ? 1 : 0.28) + '">★</span>';
  return out + "</span>";
}
function statusLabel(status) { return t("st_" + status.replace(/-/g, "_")); }

/* ---------------------------------------------------------- rendering */
function updateChrome() {
  document.documentElement.lang = S.lang;
  document.documentElement.dir = S.lang === "ar" ? "rtl" : "ltr";
  document.getElementById("brandName").textContent = t("brand");
  document.getElementById("brandSub").textContent = t("brandSub");
  document.getElementById("footBrand").textContent = t("brand");
  document.getElementById("footText").textContent = t("footText");
  document.getElementById("footDevLabel").textContent = t("developedBy");
  document.getElementById("cartLabel").textContent = t("cart");
  document.getElementById("cartBadge").textContent = cartCount();
  document.getElementById("drawerTitle").textContent = t("yourOrder");
  document.getElementById("langBtn").textContent = S.lang === "ar" ? "English" : "العربية";
  document.getElementById("authBtn").textContent = S.user ? S.user.name.split(" ")[0] + " · " + t("signOut") : t("signIn");
  var unread = S.notifications.filter(function (n) { return !n.is_read; }).length;
  var badge = document.getElementById("notifyBadge");
  badge.hidden = !unread; badge.textContent = unread;
  var nav = [["home", t("home")], ["orders", t("orders")], ["favorites", t("favorites")],
    ["reserve", t("reserve")], ["loyalty", t("loyalty")], ["kitchen", t("kitchen")], ["admin", t("admin")]];
  document.getElementById("mainNav").innerHTML = nav.map(function (n) {
    return '<button type="button" class="nav-btn' + (S.view === n[0] ? " active" : "") +
      '" data-nav="' + n[0] + '">' + n[1] + "</button>";
  }).join("");
}
function dishCard(item) {
  var fav = S.favorites.indexOf(item.id) >= 0;
  var dots = "";
  for (var i = 1; i <= 3; i++) dots += '<i class="' + (item.spicy >= i ? "on" : "") + '"></i>';
  return '<article class="dish-card"><div class="dish-art">' + dishArt(item) +
    (item.popular ? '<span class="tag">' + t("popular") + "</span>"
      : item.vegetarian ? '<span class="tag green">' + t("veg") + "</span>" : "") +
    '<button type="button" class="fav-btn' + (fav ? " on" : "") + '" data-fav="' + item.id +
    '" aria-label="favorite"><svg viewBox="0 0 24 24"><path d="M12 20.5C6 16.5 3 13.3 3 9.6 3 6.8 5.1 5 7.6 5c1.7 0 3.4 1 4.4 2.5C13 6 14.7 5 16.4 5 18.9 5 21 6.8 21 9.6c0 3.7-3 6.9-9 10.9Z" fill="' +
    (fav ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="1.8"/></svg></button></div>' +
    '<div class="dish-body"><h3>' + esc(nameOf(item)) + "</h3><p>" + esc(descOf(item)) + "</p>" +
    '<div class="meta"><span class="rate">★ ' + item.rating + "</span><span>" + item.reviews_count + " " +
    t("reviewsWord") + "</span><span>" + item.prep_minutes + " " + t("minutes") + "</span><span>" +
    item.calories + " " + t("kcal") + '</span><span class="spicy-dots">' + dots + "</span></div>" +
    '<div class="price-row"><span><span class="price">' + money(item.price) + "</span>" +
    (item.old_price ? '<span class="old-price">' + money(item.old_price) + "</span>" : "") +
    '</span><button type="button" class="add-btn" data-customise="' + item.id + '">' + t("add") +
    "</button></div></div></article>";
}
function homeView() {
  var featured = S.items.filter(function (i) { return i.popular && i.available; })[0] || S.items[0];
  var avgRating = S.items.length ? (S.items.reduce(function (s, i) { return s + i.rating; }, 0) / S.items.length).toFixed(1) : "0";
  var served = 1084 + S.orders.length;
  var html = '<section class="hero"><div><span class="eyebrow">' + t("eyebrow") + " · " + t("demoBadge") +
    "</span><h1>" + t("heroTitleA") + ' <span class="accent">' + t("heroTitleB") + "</span></h1><p>" +
    t("heroText") + '</p><div class="hero-cta"><button class="btn primary" data-scroll-menu>' +
    t("browseMenu") + '</button><button class="btn" data-nav="reserve">' + t("bookTable") + "</button></div></div>" +
    '<div class="hero-art"><div class="hero-card">' + (featured ? dishArt(featured, true) : "") +
    "<h3>" + (featured ? esc(nameOf(featured)) : "") + "</h3><p style=\"color:var(--muted)\">" +
    (featured ? esc(descOf(featured)) : "") + '</p><div class="price-row"><span class="price">' +
    (featured ? money(featured.price) : "") + '</span><button class="add-btn" data-customise="' +
    (featured ? featured.id : "") + '">' + t("add") + '</button></div></div>' +
    '<div class="hero-float"><strong>★ ' + avgRating + "</strong><br><small>" + t("heroFloat") + "</small></div></div></section>";
  html += '<section class="stats">' +
    [[S.items.length, t("statDishes")], [served.toLocaleString(), t("statOrders")],
     ["★ " + avgRating, t("statRating")], ["32", t("statTime")]].map(function (s) {
      return '<div class="stat"><strong>' + s[0] + "</strong><span>" + s[1] + "</span></div>"; }).join("") + "</section>";
  html += '<section class="section"><div class="section-head"><div><h2>' + t("offersTitle") +
    "</h2><p>" + t("offersSub") + '</p></div></div><div class="offers">' +
    S.coupons.map(function (c) {
      return '<div class="offer"><span class="code">' + esc(c.code) + "</span><p>" +
        esc(S.lang === "ar" ? c.title_ar : c.title_en) + '</p><button class="btn small" data-coupon="' +
        esc(c.code) + '">' + t("copyApply") + "</button></div>"; }).join("") + "</div></section>";
  html += '<section class="section" id="menuSection"><div class="section-head"><div><h2>' +
    t("menuTitle") + "</h2><p>" + t("menuSub") + '</p></div></div>' +
    '<div class="toolbar"><input class="search" id="searchInput" placeholder="' + t("searchPh") +
    '" value="' + esc(S.query) + '"><label class="toggle"><input type="checkbox" id="vegToggle"' +
    (S.vegetarian ? " checked" : "") + "> " + t("vegOnly") + '</label><select id="sortSelect">' +
    [["popular", t("sortPopular")], ["rating", t("sortRating")], ["price-low", t("sortLow")],
     ["price-high", t("sortHigh")]].map(function (o) {
      return '<option value="' + o[0] + '"' + (S.sort === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
    }).join("") + "</select></div>" +
    '<div class="chips"><button class="chip' + (S.category === "all" ? " active" : "") +
    '" data-cat="all">' + t("all") + "</button>" +
    S.categories.map(function (c) {
      return '<button class="chip' + (S.category === c.slug ? " active" : "") + '" data-cat="' +
        c.slug + '">' + esc(nameOf(c)) + "</button>"; }).join("") + "</div>" +
    '<div id="menuGrid">' + menuGridHtml(false) + "</div></section>";
  return html;
}
function menuGridHtml(favoritesOnly) {
  var items = filterMenu(S.items, { category: favoritesOnly ? "all" : S.category,
    query: favoritesOnly ? "" : S.query, vegetarian: S.vegetarian, sort: S.sort,
    favoritesOnly: favoritesOnly, favorites: S.favorites });
  if (!items.length) return '<div class="empty">' + (favoritesOnly ? t("favEmpty") : t("noDishes")) + "</div>";
  return '<div class="menu-grid">' + items.map(dishCard).join("") + "</div>";
}
function timelineHtml(order) {
  var steps = order.order_type === "delivery"
    ? ["received", "confirmed", "preparing", "ready", "on-the-way", "delivered"]
    : ["received", "confirmed", "preparing", "ready", "completed"];
  if (order.status === "cancelled")
    return '<p><span class="status cancelled">' + statusLabel("cancelled") + "</span></p>";
  var idx = steps.indexOf(order.status);
  return '<div class="timeline">' + steps.map(function (s, i) {
    return '<div class="t-step' + (i < idx ? " done" : i === idx ? " now" : "") + '">' +
      statusLabel(s) + "</div>"; }).join("") + "</div>";
}
function orderCard(order, withActions) {
  var lines = (order.items || []).map(function (li) {
    var mods = (li.modifiers || []).map(function (m) { return nameOf(m); }).join(", ");
    return "<div>" + li.qty + " × " + esc(nameOf(li)) +
      (mods ? ' <small style="color:var(--faint)">(' + esc(mods) + ")</small>" : "") +
      ' <span style="color:var(--muted)">' + money(li.line_total) + "</span></div>";
  }).join("");
  var canCancel = ["received", "confirmed"].indexOf(order.status) >= 0;
  return '<article class="panel order-card"><div class="order-head"><div><strong>' + t("orderCode") +
    " " + esc(order.code) + '</strong> <span style="color:var(--muted)">· ' +
    t(order.order_type === "dine-in" ? "dineIn" : order.order_type) +
    (order.table_number ? " · " + t("table") + " " + order.table_number : "") + " · " +
    esc(String(order.created_at).slice(0, 16).replace("T", " ")) + '</span></div>' +
    '<span class="status ' + order.status + '">' + statusLabel(order.status) + "</span></div>" +
    timelineHtml(order) + lines +
    '<div class="price-row"><span style="color:var(--muted)">' + t("eta") + ": " + order.eta_minutes +
    " " + t("minutes") + '</span><span class="price">' + money(order.total) + "</span></div>" +
    (withActions ? '<div class="hero-cta"><button class="btn small" data-track="' + order.id + '">' +
      t("track") + '</button><button class="btn small" data-reorder="' + order.id + '">' + t("reorder") +
      "</button>" + (canCancel ? '<button class="btn small danger" data-cancel-order="' + order.id + '">' +
      t("cancelOrder") + "</button>" : "") + "</div>" : "") + "</article>";
}
function ordersView() {
  if (!S.user) return '<section class="section"><div class="empty">' + t("signInFirst") +
    '<br><br><button class="btn primary" data-open-auth>' + t("signIn") + "</button></div></section>";
  var mine = S.user.role === "customer" ? S.orders
    : S.orders.filter(function (o) { return o.user_id === S.user.id; });
  return '<section class="section"><div class="section-head"><div><h2>' + t("orders") +
    "</h2><p>" + t("liveNote") + "</p></div></div>" +
    (mine.length ? mine.map(function (o) { return orderCard(o, true); }).join("")
      : '<div class="empty">' + t("noOrders") + "</div>") + "</section>";
}

function reserveView() {
  var today = new Date().toISOString().slice(0, 10);
  var areas = [];
  S.tables.forEach(function (tb) { if (areas.indexOf(tb.area_en) < 0) areas.push(tb.area_en); });
  var html = '<section class="section"><div class="section-head"><div><h2>' + t("reserveTitle") +
    "</h2><p>" + t("reserveSub") + '</p></div></div><div class="grid-2">' +
    '<form class="panel" id="reserveForm"><h3>' + t("bookTable") + "</h3>" +
    '<div class="form-row"><div class="field"><label>' + t("name") + '</label><input name="name" required value="' +
    esc(S.user ? S.user.name : "") + '"></div><div class="field"><label>' + t("phone") +
    '</label><input name="phone" value="' + esc(S.user ? S.user.phone : "") + '"></div></div>' +
    '<div class="form-row"><div class="field"><label>' + t("date") + '</label><input type="date" name="date" required value="' +
    today + '" min="' + today + '"></div><div class="field"><label>' + t("time") +
    '</label><input type="time" name="time" required value="20:00"></div></div>' +
    '<div class="form-row"><div class="field"><label>' + t("guests") +
    '</label><input type="number" name="guests" min="1" max="20" value="4"></div>' +
    '<div class="field"><label>' + t("table") + '</label><select name="table_number">' +
    S.tables.map(function (tb) {
      return '<option value="' + tb.number + '">' + t("table") + " " + tb.number + " · " + tb.seats +
        " " + t("seats") + " · " + esc(S.lang === "ar" ? tb.area_ar : tb.area_en) + "</option>";
    }).join("") + "</select></div></div>" +
    '<div class="field"><label>' + t("occasion") + '</label><input name="occasion" placeholder="' +
    t("occasionPh") + '"></div><button class="btn primary" type="submit">' + t("reserveBtn") +
    "</button></form>" +
    '<div class="panel"><h3>' + t("myReservations") + "</h3>" +
    (S.reservations.length ? S.reservations.map(function (r) {
      return '<div class="switch-row"><div><strong>' + esc(r.name) + "</strong><br><small style=\"color:var(--muted)\">" +
        esc(r.date) + " · " + esc(r.time) + " · " + r.guests + " " + t("guests") +
        (r.table_number ? " · " + t("table") + " " + r.table_number : "") +
        (r.occasion ? " · " + esc(r.occasion) : "") + '</small></div>' +
        '<span><span class="status delivered">' + t("confirmed") + '</span> ' +
        '<button class="btn small danger" data-cancel-res="' + r.id + '">' + t("cancel") + "</button></span></div>";
    }).join("") : '<p style="color:var(--muted)">' + t("noReservations") + "</p>") + "</div></div>" +
    '<div class="section-head" style="margin-top:2.2rem"><div><h2>' + t("tablesTitle") +
    "</h2><p>" + t("tablesSub") + '</p></div></div><div class="table-grid">' +
    S.tables.map(function (tb) {
      return '<div class="panel table-card"><div class="num">' + tb.number + "</div><div>" +
        esc(S.lang === "ar" ? tb.area_ar : tb.area_en) + " · " + tb.seats + " " + t("seats") +
        '</div><div style="margin:.7rem auto;width:92px">' + qrSvg(tb.qr_code) + "</div><small style=\"color:var(--muted)\">" +
        t("scanHint") + ' · ' + esc(tb.qr_code) + '</small><br><button class="btn small" data-table-order="' +
        tb.number + '">' + t("orderHere") + "</button></div>";
    }).join("") + "</div></section>";
  return html;
}
function loyaltyView() {
  var points = S.user ? S.user.loyalty_points : 0;
  var html = '<section class="section"><div class="loyalty-hero"><h2>' + t("loyaltyTitle") +
    '</h2><p style="color:var(--muted)">' + t("loyaltySub") + '</p><div class="points">' +
    points.toLocaleString() + '</div><div>' + t("yourPoints") + " · " +
    t("pointsValue", { x: round2(points * 0.10) }) + "</div>" +
    (S.user ? "" : '<br><button class="btn primary" data-open-auth>' + t("signIn") + "</button>") +
    '</div><div class="grid-2" style="margin-top:1.15rem"><div class="panel"><h3>' + t("writeReview") +
    '</h3><form id="reviewForm"><div class="field"><label>' + t("chooseDish") +
    '</label><select name="item_id">' + S.items.filter(function (i) { return i.available; }).map(function (i) {
      return '<option value="' + i.id + '">' + esc(nameOf(i)) + "</option>"; }).join("") + "</select></div>" +
    '<div class="field"><label>' + t("yourRating") + '</label><span class="stars" id="reviewStars">' +
    [1, 2, 3, 4, 5].map(function (n) {
      return '<button type="button" data-star="' + n + '" class="' + (n <= S.reviewRating ? "on" : "") + '">★</button>';
    }).join("") + '</span></div><div class="field"><textarea name="comment" rows="3" placeholder="' +
    t("commentPh") + '"></textarea></div><button class="btn primary" type="submit">' +
    t("submitReview") + "</button></form></div>" +
    '<div class="panel"><h3>' + t("reviewsTitle") + "</h3>" +
    S.reviews.slice(0, 8).map(function (r) {
      return '<div class="review"><strong>' + esc(r.author) + "</strong> " + starsHtml(r.rating) +
        '<br><small style="color:var(--amber2)">' + esc(nameOf(r)) + "</small><p>" + esc(r.comment) +
        "</p></div>"; }).join("") + "</div></div></section>";
  return html;
}
function kitchenView() {
  if (!S.user || (S.user.role !== "kitchen" && S.user.role !== "manager")) {
    return '<section class="section"><div class="empty">' + t("needKitchen") +
      '<br><br><button class="btn primary" data-demo="kitchen@demo.sa|kitchen123">' +
      t("kitchenRole") + "</button></div></section>";
  }
  var cols = [["received", t("st_received")], ["confirmed", t("st_confirmed")],
    ["preparing", t("st_preparing")], ["ready", t("st_ready")], ["on-the-way", t("st_on_the_way")]];
  var active = S.orders.filter(function (o) {
    return ["received", "confirmed", "preparing", "ready", "on-the-way"].indexOf(o.status) >= 0; });
  return '<section class="section"><div class="section-head"><div><h2>' + t("kitchenTitle") +
    "</h2><p>" + t("kitchenSub") + '</p></div><span class="status">' + active.length + " " +
    t("totalOrders") + '</span></div><div class="kitchen-cols">' +
    cols.map(function (col) {
      var inCol = active.filter(function (o) { return o.status === col[0]; });
      return '<div class="k-col"><h3>' + col[1] + "<span>" + inCol.length + "</span></h3>" +
        (inCol.length ? inCol.map(function (o) {
          return '<div class="k-card"><strong>' + esc(o.code) + '</strong> <span class="status ' +
            o.status + '">' + t(o.order_type === "dine-in" ? "dineIn" : o.order_type) +
            (o.table_number ? " " + o.table_number : "") + '</span><div class="age">' +
            esc(o.customer_name) + " · " + esc(String(o.created_at).slice(11, 16)) + "</div><ul>" +
            (o.items || []).map(function (li) {
              var mods = (li.modifiers || []).map(function (m) { return nameOf(m); }).join(", ");
              return "<li>" + li.qty + " × " + esc(nameOf(li)) + (mods ? " (" + esc(mods) + ")" : "") + "</li>";
            }).join("") + "</ul>" + (o.notes ? '<p style="color:var(--amber2)">' + esc(o.notes) + "</p>" : "") +
            '<button class="btn small primary" data-advance="' + o.id + '">' + t("advance") + " → " +
            statusLabel(nextStatus(o.status, o.order_type) || o.status) + "</button></div>";
        }).join("") : '<div class="empty">' + t("queueEmpty") + "</div>") + "</div>";
    }).join("") + "</div></section>";
}
function barChart(data, valueKey, labelFn) {
  var max = Math.max.apply(null, data.map(function (d) { return d[valueKey]; }).concat([1]));
  var w = 560, h = 190, bw = w / Math.max(data.length, 1);
  var bars = data.map(function (d, i) {
    var bh = Math.max(3, (h - 44) * d[valueKey] / max);
    return '<rect x="' + (i * bw + 4) + '" y="' + (h - 26 - bh) + '" width="' + (bw - 8) +
      '" height="' + bh + '" rx="5" fill="url(#barGrad)"><title>' + esc(labelFn(d)) + ": " +
      d[valueKey] + '</title></rect><text x="' + (i * bw + bw / 2) + '" y="' + (h - 8) +
      '" text-anchor="middle">' + esc(labelFn(d)) + "</text>";
  }).join("");
  return '<svg class="chart" viewBox="0 0 ' + w + " " + h + '"><defs><linearGradient id="barGrad" x1="0" y1="1" x2="0" y2="0">' +
    '<stop offset="0" stop-color="#d96f32"/><stop offset="1" stop-color="#ffcf7d"/></linearGradient></defs>' + bars + "</svg>";
}
function adminView() {
  if (!S.user || S.user.role !== "manager") {
    return '<section class="section"><div class="empty">' + t("needManager") +
      '<br><br><button class="btn primary" data-demo="manager@demo.sa|manager123">' +
      t("managerRole") + "</button></div></section>";
  }
  var a = S.analytics || analyticsFromOrders(S.orders, S.items, S.categories);
  var maxCat = Math.max.apply(null, a.sales_by_category.map(function (c) { return c.revenue; }).concat([1]));
  var maxDish = Math.max.apply(null, a.top_dishes.map(function (d) { return d.qty; }).concat([1]));
  var typeTotal = Math.max(1, Object.keys(a.orders_by_type).reduce(function (s, k) { return s + a.orders_by_type[k]; }, 0));
  var html = '<section class="section"><div class="section-head"><div><h2>' + t("adminTitle") +
    "</h2><p>" + t("adminSub") + '</p></div></div><section class="stats">' +
    [[money(a.revenue), t("revenue")], [a.total_orders, t("totalOrders")],
     [money(a.average_order), t("avgOrder")], [S.items.length, t("statDishes")]].map(function (s) {
      return '<div class="stat"><strong>' + s[0] + "</strong><span>" + s[1] + "</span></div>"; }).join("") +
    '</section><div class="grid-2"><div class="panel"><h3>' + t("salesByDay") + "</h3>" +
    barChart(a.sales_by_day, "revenue", function (d) { return d.date.slice(5); }) + "</div>" +
    '<div class="panel"><h3>' + t("peakHours") + "</h3>" +
    barChart(a.peak_hours, "orders", function (d) { return d.hour + ":00"; }) + "</div></div>" +
    '<div class="grid-2" style="margin-top:1.15rem"><div class="panel"><h3>' + t("topDishes") + "</h3>" +
    a.top_dishes.map(function (d) {
      var item = S.items.filter(function (i) { return i.name_en === d.name_en; })[0];
      return '<div class="bar-row"><span>' + esc(item ? nameOf(item) : d.name_en) +
        '</span><span class="bar-track"><span class="bar-fill" style="display:block;width:' +
        Math.round(d.qty / maxDish * 100) + '%"></span></span><span>' + d.qty + " · " + money(d.revenue) + "</span></div>";
    }).join("") + '</div><div class="panel"><h3>' + t("byCategory") + "</h3>" +
    a.sales_by_category.map(function (c) {
      return '<div class="bar-row"><span>' + esc(nameOf(c)) +
        '</span><span class="bar-track"><span class="bar-fill" style="display:block;width:' +
        Math.round(c.revenue / maxCat * 100) + '%"></span></span><span>' + money(c.revenue) + "</span></div>";
    }).join("") + "<h3 style=\"margin-top:1.2rem\">" + t("byType") + "</h3>" +
    Object.keys(a.orders_by_type).map(function (k) {
      return '<div class="bar-row"><span>' + t(k === "dine-in" ? "dineIn" : k) +
        '</span><span class="bar-track"><span class="bar-fill" style="display:block;width:' +
        Math.round(a.orders_by_type[k] / typeTotal * 100) + '%"></span></span><span>' +
        a.orders_by_type[k] + "</span></div>";
    }).join("") + "</div></div>" +
    '<div class="panel" style="margin-top:1.15rem"><h3>' + t("menuControl") + "</h3>" +
    '<div style="overflow:auto"><table class="data"><thead><tr><th>' + t("dish") + "</th><th>" +
    t("price") + "</th><th>★</th><th>" + t("status") + "</th></tr></thead><tbody>" +
    S.items.map(function (i) {
      return "<tr><td>" + esc(nameOf(i)) + '</td><td><input type="number" min="1" step="1" value="' +
        i.price + '" data-price-input="' + i.id + '" style="width:92px;padding:.35rem .5rem"> ' +
        '<button class="btn small" data-save-price="' + i.id + '">' + t("save") + "</button></td><td>" +
        i.rating + '</td><td><button class="btn small" data-toggle-item="' + i.id + '">' +
        (i.available ? t("available") : t("unavailable")) + "</button></td></tr>";
    }).join("") + "</tbody></table></div></div>" +
    '<div class="panel" style="margin-top:1.15rem"><h3>' + t("recentOrders") + "</h3>" +
    '<div style="overflow:auto"><table class="data"><thead><tr><th>' + t("orderCode") + "</th><th>" +
    t("name") + "</th><th>" + t("type") + "</th><th>" + t("status") + "</th><th>" + t("total") +
    "</th></tr></thead><tbody>" +
    S.orders.slice(0, 12).map(function (o) {
      return "<tr><td>" + esc(o.code) + "</td><td>" + esc(o.customer_name) + "</td><td>" +
        t(o.order_type === "dine-in" ? "dineIn" : o.order_type) + '</td><td><span class="status ' +
        o.status + '">' + statusLabel(o.status) + "</span></td><td>" + money(o.total) + "</td></tr>";
    }).join("") + "</tbody></table></div></div></section>";
  return html;
}
function render() {
  updateChrome();
  var app = document.getElementById("app");
  if (S.view === "orders") app.innerHTML = ordersView();
  else if (S.view === "favorites") app.innerHTML = '<section class="section"><div class="section-head"><div><h2>' +
    t("favorites") + "</h2></div></div>" + menuGridHtml(true) + "</section>";
  else if (S.view === "reserve") app.innerHTML = reserveView();
  else if (S.view === "loyalty") app.innerHTML = loyaltyView();
  else if (S.view === "kitchen") app.innerHTML = kitchenView();
  else if (S.view === "admin") app.innerHTML = adminView();
  else app.innerHTML = homeView();
  bindView();
}

/* ---------------------------------------------------------- cart drawer */
function openCart() { document.getElementById("cartWrap").hidden = false; renderCart(); }
function closeCart() { document.getElementById("cartWrap").hidden = true; }
function renderCart() {
  var body = document.getElementById("cartBody");
  if (!S.cart.length) {
    body.innerHTML = '<div class="empty">' + t("emptyCart") + "</div>";
    return;
  }
  var p = pricing();
  var remaining = round2(150 - (p.subtotal - p.couponDiscount));
  var html = S.cart.map(function (l, idx) {
    return '<div class="cart-line"><div class="grow"><strong>' + esc(nameOf(l)) + "</strong><small>" +
      l.modifiers.map(function (m) { return nameOf(m); }).join(", ") + "</small><small>" +
      money(l.unitPrice) + '</small></div><span class="qty"><button data-cart-dec="' + idx +
      '">−</button>' + l.qty + '<button data-cart-inc="' + idx + '">+</button></span>' +
      "<strong>" + money(l.unitPrice * l.qty) + "</strong></div>";
  }).join("");
  html += '<div style="margin:1rem 0"><div class="progress"><i style="width:' +
    Math.min(100, Math.round((p.subtotal - p.couponDiscount) / 150 * 100)) + '%"></i></div><small>' +
    (remaining > 0 && S.orderType === "delivery" ? t("freeDelHint", { x: remaining }) : t("freeDelDone")) +
    "</small></div>";
  html += '<div class="seg" role="tablist">' +
    [["delivery", t("delivery")], ["pickup", t("pickup")], ["dine-in", t("dineIn")]].map(function (o) {
      return '<button type="button" data-order-type="' + o[0] + '" class="' +
        (S.orderType === o[0] ? "active" : "") + '">' + o[1] + "</button>"; }).join("") + "</div>";
  if (S.orderType === "dine-in") {
    var tb = S.tables.filter(function (x) { return x.number === S.tableNumber; })[0] || S.tables[0];
    html += '<div class="field" style="margin-top:1rem"><label>' + t("table") +
      '</label><select id="tableSelect">' + S.tables.map(function (x) {
        return '<option value="' + x.number + '"' + (x.number === S.tableNumber ? " selected" : "") +
          ">" + t("table") + " " + x.number + " · " + esc(S.lang === "ar" ? x.area_ar : x.area_en) +
          "</option>"; }).join("") + '</select></div><div class="qr-box">' + qrSvg(tb.qr_code) +
      "<div><strong>" + t("table") + " " + tb.number + " · " + esc(tb.qr_code) + "</strong><br><small style=\"color:var(--muted)\">" +
      t("scanHint") + "</small></div></div>";
  }
  html += '<div class="form-row" style="margin-top:1rem"><input id="couponInput" placeholder="' +
    t("couponPh") + '" value="' + esc(S.coupon ? S.coupon.code : "") +
    '"><button class="btn" id="applyCoupon" type="button">' + t("apply") + "</button></div>";
  if (S.user && S.user.loyalty_points > 0) {
    html += '<label class="toggle" style="margin-top:.8rem"><input type="checkbox" id="usePoints"' +
      (S.usePoints ? " checked" : "") + "> " + t("usePoints") + " · " +
      t("pointsAvailable", { x: S.user.loyalty_points, y: round2(S.user.loyalty_points * 0.10) }) + "</label>";
  }
  html += '<div class="totals"><div><span>' + t("subtotal") + "</span><span>" + money(p.subtotal) +
    "</span></div>" + (p.discount ? "<div><span>" + t("discount") + "</span><span>−" + money(p.discount) + "</span></div>" : "") +
    "<div><span>" + t("deliveryFee") + "</span><span" + (p.deliveryFee === 0 ? ' class="free"' : "") + ">" +
    (p.deliveryFee === 0 ? t("free") : money(p.deliveryFee)) + "</span></div>" +
    "<div><span>" + t("vat") + "</span><span>" + money(p.vatIncluded) + "</span></div>" +
    '<div class="grand"><span>' + t("total") + "</span><span>" + money(p.total) + "</span></div></div>" +
    "<p><small>" + t("pointsEarned", { x: p.loyaltyEarned }) + "</small></p>";
  if (!S.checkoutStep) {
    html += '<button class="btn primary" id="toCheckout" style="width:100%">' + t("checkout") + "</button>";
  } else if (!S.user) {
    html += "<p>" + t("signInFirst") + '</p><button class="btn primary" data-open-auth style="width:100%">' +
      t("signIn") + "</button>";
  } else {
    html += '<form id="checkoutForm"><div class="form-row"><div class="field"><label>' + t("name") +
      '</label><input name="name" required value="' + esc(S.user.name) + '"></div>' +
      '<div class="field"><label>' + t("phone") + '</label><input name="phone" required value="' +
      esc(S.user.phone || "") + '"></div></div>' +
      (S.orderType === "delivery" ? '<div class="field"><label>' + t("address") +
        '</label><input name="address" required placeholder="' + t("addressPh") + '"></div>' : "") +
      '<div class="field"><label>' + t("payment") + '</label><div class="seg">' +
      [["card", t("card")], ["apple-pay", t("applePay")], ["cash", t("cash")]].map(function (o) {
        return '<button type="button" data-payment="' + o[0] + '" class="' +
          (S.payment === o[0] ? "active" : "") + '">' + o[1] + "</button>"; }).join("") + "</div></div>" +
      '<div class="field"><label>' + t("notes") + '</label><textarea name="notes" rows="2" placeholder="' +
      t("notesPh") + '"></textarea></div>' +
      '<button class="btn primary" type="submit" style="width:100%">' + t("placeOrder") + " · " +
      money(p.total) + "</button></form>";
  }
  body.innerHTML = html;
  bindCart();
}
function bindCart() {
  var body = document.getElementById("cartBody");
  body.querySelectorAll("[data-cart-inc]").forEach(function (b) {
    b.onclick = function () { S.cart[Number(b.dataset.cartInc)].qty++; renderCart(); updateChrome(); }; });
  body.querySelectorAll("[data-cart-dec]").forEach(function (b) {
    b.onclick = function () {
      var i = Number(b.dataset.cartDec);
      S.cart[i].qty--; if (S.cart[i].qty < 1) S.cart.splice(i, 1);
      renderCart(); updateChrome(); }; });
  body.querySelectorAll("[data-order-type]").forEach(function (b) {
    b.onclick = function () { S.orderType = b.dataset.orderType; renderCart(); }; });
  body.querySelectorAll("[data-payment]").forEach(function (b) {
    b.onclick = function () { S.payment = b.dataset.payment; renderCart(); }; });
  var tableSelect = document.getElementById("tableSelect");
  if (tableSelect) tableSelect.onchange = function () { S.tableNumber = Number(tableSelect.value); renderCart(); };
  var applyBtn = document.getElementById("applyCoupon");
  if (applyBtn) applyBtn.onclick = function () {
    applyCoupon(document.getElementById("couponInput").value.trim().toUpperCase()); };
  var points = document.getElementById("usePoints");
  if (points) points.onchange = function () { S.usePoints = points.checked; renderCart(); };
  var toCheckout = document.getElementById("toCheckout");
  if (toCheckout) toCheckout.onclick = function () { S.checkoutStep = true; renderCart(); };
  var authBtn = body.querySelector("[data-open-auth]");
  if (authBtn) authBtn.onclick = openAuth;
  var form = document.getElementById("checkoutForm");
  if (form) form.onsubmit = function (ev) {
    ev.preventDefault();
    var fd = new FormData(form);
    placeOrder({ name: fd.get("name"), phone: fd.get("phone"),
      address: fd.get("address") || "", notes: fd.get("notes") || "" })
      .then(function (order) {
        S.cart = []; S.coupon = null; S.usePoints = false; S.checkoutStep = false;
        closeCart(); toast(t("orderPlaced"));
        return loadUserData().then(function () {
          S.view = "orders"; render(); openTracking(order.id); });
      }).catch(function (e) { toast(e.message); });
  };
}
function applyCoupon(code) {
  if (!code) { S.coupon = null; renderCart(); return; }
  var coupon = S.coupons.filter(function (c) { return c.code === code; })[0];
  if (!coupon) { toast(S.lang === "ar" ? "الكوبون غير صالح" : "Coupon code is not valid"); return; }
  if (cartSubtotal() < (coupon.min_order || 0)) {
    toast((S.lang === "ar" ? "يحتاج هذا الكوبون حدا أدنى " : "This coupon needs a minimum order of ") +
      money(coupon.min_order));
    return;
  }
  S.coupon = coupon; toast(t("couponApplied") + ": " + code);
  if (!document.getElementById("cartWrap").hidden) renderCart();
}

/* ---------------------------------------------------------- modals */
function openModal(html) {
  document.getElementById("modalBody").innerHTML = html;
  document.getElementById("modalWrap").hidden = false;
}
function closeModal() { document.getElementById("modalWrap").hidden = true; S.trackingId = null; }
function openAuth() {
  var demos = [["customer@demo.sa", "customer123", t("customerRole")],
    ["kitchen@demo.sa", "kitchen123", t("kitchenRole")],
    ["manager@demo.sa", "manager123", t("managerRole")]];
  openModal("<h2>" + t("signIn") + "</h2><p style=\"color:var(--muted)\">" + t("demoNote") +
    "</p><h3>" + t("oneClick") + '</h3><div class="demo-accounts">' +
    demos.map(function (d) {
      return '<button class="demo-acc" data-demo="' + d[0] + "|" + d[1] + '"><span><span class="role">' +
        d[2] + "</span><small>" + d[0] + " · " + d[1] + '</small></span><span>→</span></button>';
    }).join("") + '</div><form id="authForm"><div class="field"><label>' + t("name") +
    '</label><input name="name" autocomplete="name"></div><div class="field"><label>' + t("email") +
    '</label><input name="email" type="email" required autocomplete="email"></div>' +
    '<div class="field"><label>' + t("password") +
    '</label><input name="password" type="password" required autocomplete="current-password"></div>' +
    '<div class="form-row"><button class="btn primary" type="submit" data-mode="login">' + t("signIn") +
    '</button><button class="btn" type="submit" data-mode="register">' + t("createAccount") +
    "</button></div></form>");
  bindDemoButtons(document.getElementById("modalBody"));
  var mode = "login";
  document.querySelectorAll("#authForm [data-mode]").forEach(function (b) {
    b.onclick = function () { mode = b.dataset.mode; }; });
  document.getElementById("authForm").onsubmit = function (ev) {
    ev.preventDefault();
    var fd = new FormData(ev.target);
    var action = mode === "register"
      ? doRegister(fd.get("name"), fd.get("email"), fd.get("password"), "")
      : doLogin(fd.get("email"), fd.get("password"));
    action.then(function () {
      closeModal(); toast(t("welcome") + ", " + S.user.name);
      return refresh().then(function () { if (!document.getElementById("cartWrap").hidden) renderCart(); });
    }).catch(function (e) { toast(e.message); });
  };
}
function bindDemoButtons(root) {
  root.querySelectorAll("[data-demo]").forEach(function (b) {
    b.onclick = function () {
      var parts = b.dataset.demo.split("|");
      doLogin(parts[0], parts[1]).then(function () {
        closeModal(); toast(t("welcome") + ", " + S.user.name);
        if (S.user.role === "kitchen") S.view = "kitchen";
        else if (S.user.role === "manager" && S.view === "home") S.view = "admin";
        return refresh().then(function () { if (!document.getElementById("cartWrap").hidden) renderCart(); });
      }).catch(function (e) { toast(e.message); });
    };
  });
}
function openCustomise(itemId) {
  var item = S.items.filter(function (i) { return i.id === itemId; })[0];
  if (!item) return;
  var selected = {}, qty = 1;
  var groups = {};
  (item.modifiers || []).forEach(function (m) {
    var key = m.group_en;
    (groups[key] = groups[key] || { en: m.group_en, ar: m.group_ar, multi: m.multi, options: [] }).options.push(m);
  });
  Object.keys(groups).forEach(function (g) {
    if (!groups[g].multi) selected[groups[g].options[0].id] = groups[g].options[0];
  });
  function draw() {
    var mods = Object.keys(selected).map(function (k) { return selected[k]; });
    var unit = round2(item.price + mods.reduce(function (s, m) { return s + m.price; }, 0));
    openModal(dishArt(item, true) + "<h2>" + esc(nameOf(item)) + "</h2><p style=\"color:var(--muted)\">" +
      esc(descOf(item)) + "</p><div class=\"meta\"><span class=\"rate\">★ " + item.rating + "</span><span>" +
      item.prep_minutes + " " + t("minutes") + "</span><span>" + item.calories + " " + t("kcal") +
      "</span></div><h3>" + t("customise") + "</h3>" +
      Object.keys(groups).map(function (g) {
        var group = groups[g];
        return '<div class="mod-group"><h4>' + esc(S.lang === "ar" ? group.ar : group.en) +
          '</h4><div class="mod-opts">' + group.options.map(function (m) {
            return '<button type="button" class="mod-opt' + (selected[m.id] ? " on" : "") +
              '" data-mod="' + m.id + '" data-group="' + esc(g) + '">' + esc(nameOf(m)) +
              (m.price ? " +" + money(m.price) : "") + "</button>"; }).join("") + "</div></div>";
      }).join("") +
      '<div class="price-row"><span class="qty"><button id="qtyDec" type="button">−</button>' + qty +
      '<button id="qtyInc" type="button">+</button></span>' +
      '<button class="btn primary" id="confirmAdd">' + t("addToCart") + " · " + money(unit * qty) +
      "</button></div>");
    document.querySelectorAll("[data-mod]").forEach(function (b) {
      b.onclick = function () {
        var mod = item.modifiers.filter(function (m) { return m.id === Number(b.dataset.mod); })[0];
        var group = groups[b.dataset.group];
        if (group.multi) {
          if (selected[mod.id]) delete selected[mod.id]; else selected[mod.id] = mod;
        } else {
          group.options.forEach(function (m) { delete selected[m.id]; });
          selected[mod.id] = mod;
        }
        draw();
      };
    });
    document.getElementById("qtyInc").onclick = function () { qty = Math.min(50, qty + 1); draw(); };
    document.getElementById("qtyDec").onclick = function () { qty = Math.max(1, qty - 1); draw(); };
    document.getElementById("confirmAdd").onclick = function () {
      addToCart(item, Object.keys(selected).map(function (k) { return selected[k]; }), qty);
      closeModal(); openCart();
    };
  }
  draw();
}
function openTracking(orderId) {
  S.trackingId = orderId;
  var order = S.orders.filter(function (o) { return o.id === orderId; })[0];
  if (!order) return;
  openModal("<h2>" + t("trackTitle") + "</h2><p style=\"color:var(--muted)\">" + t("liveNote") +
    "</p>" + orderCard(order, false) +
    (["delivered", "completed", "cancelled"].indexOf(order.status) < 0
      ? '<button class="btn primary" id="simulateBtn">' + t("simulate") + "</button>" : ""));
  var btn = document.getElementById("simulateBtn");
  if (btn) btn.onclick = function () {
    advanceOrder(order).then(function () {
      return loadUserData();
    }).then(function () { render(); openTracking(orderId); })
      .catch(function (e) { toast(e.message); });
  };
}
function openNotifications() {
  if (!S.user) { openAuth(); return; }
  openModal("<h2>" + t("notifications") + "</h2>" +
    (S.notifications.length ? S.notifications.map(function (n) {
      return '<div class="notif' + (n.is_read ? "" : " unread") + '"><strong>' +
        esc(S.lang === "ar" ? n.title_ar : n.title_en) + "</strong><p>" +
        esc(S.lang === "ar" ? n.body_ar : n.body_en) + "</p></div>"; }).join("")
      : '<div class="empty">' + t("noNotifications") + "</div>") +
    '<br><button class="btn" id="markRead">' + t("markRead") + "</button>");
  document.getElementById("markRead").onclick = function () {
    if (MODE === "api") {
      api("/api/notifications", { method: "POST", body: {} }).then(function () {
        return loadUserData(); }).then(function () { updateChrome(); openNotifications(); });
    } else {
      var db = localDb();
      db.notifications.forEach(function (n) { if (n.user_id === S.user.id) n.is_read = 1; });
      saveLocal(db); loadUserData().then(function () { updateChrome(); openNotifications(); });
    }
  };
}

/* ---------------------------------------------------------- events */
function bindView() {
  var app = document.getElementById("app");
  app.querySelectorAll("[data-nav]").forEach(function (b) {
    b.onclick = function () { S.view = b.dataset.nav; render(); window.scrollTo({ top: 0, behavior: "smooth" }); }; });
  app.querySelectorAll("[data-customise]").forEach(function (b) {
    b.onclick = function () { openCustomise(Number(b.dataset.customise)); }; });
  app.querySelectorAll("[data-fav]").forEach(function (b) {
    b.onclick = function () { toggleFavorite(Number(b.dataset.fav)); }; });
  app.querySelectorAll("[data-coupon]").forEach(function (b) {
    b.onclick = function () { applyCoupon(b.dataset.coupon); openCart(); }; });
  app.querySelectorAll("[data-cat]").forEach(function (b) {
    b.onclick = function () { S.category = b.dataset.cat; render();
      document.getElementById("menuSection").scrollIntoView({ behavior: "smooth" }); }; });
  app.querySelectorAll("[data-open-auth]").forEach(function (b) { b.onclick = openAuth; });
  bindDemoButtons(app);
  var scrollBtn = app.querySelector("[data-scroll-menu]");
  if (scrollBtn) scrollBtn.onclick = function () {
    document.getElementById("menuSection").scrollIntoView({ behavior: "smooth" }); };
  var search = document.getElementById("searchInput");
  if (search) search.oninput = function () {
    S.query = search.value;
    document.getElementById("menuGrid").innerHTML = menuGridHtml(false);
    bindView();
    var again = document.getElementById("searchInput");
    again.focus(); again.setSelectionRange(again.value.length, again.value.length);
  };
  var veg = document.getElementById("vegToggle");
  if (veg) veg.onchange = function () { S.vegetarian = veg.checked; render();
    document.getElementById("menuSection").scrollIntoView(); };
  var sort = document.getElementById("sortSelect");
  if (sort) sort.onchange = function () { S.sort = sort.value; render();
    document.getElementById("menuSection").scrollIntoView(); };
  app.querySelectorAll("[data-track]").forEach(function (b) {
    b.onclick = function () { openTracking(Number(b.dataset.track)); }; });
  app.querySelectorAll("[data-cancel-order]").forEach(function (b) {
    b.onclick = function () {
      var order = S.orders.filter(function (o) { return o.id === Number(b.dataset.cancelOrder); })[0];
      cancelOrder(order).then(function () { return loadUserData(); }).then(render)
        .catch(function (e) { toast(e.message); }); }; });
  app.querySelectorAll("[data-reorder]").forEach(function (b) {
    b.onclick = function () {
      var order = S.orders.filter(function (o) { return o.id === Number(b.dataset.reorder); })[0];
      (order.items || []).forEach(function (li) {
        var item = S.items.filter(function (i) { return i.id === li.item_id; })[0];
        if (item) addToCart(item, li.modifiers || [], li.qty);
      });
      openCart(); }; });
  app.querySelectorAll("[data-advance]").forEach(function (b) {
    b.onclick = function () {
      var order = S.orders.filter(function (o) { return o.id === Number(b.dataset.advance); })[0];
      advanceOrder(order).then(function () { return loadUserData(); }).then(render)
        .catch(function (e) { toast(e.message); }); }; });
  app.querySelectorAll("[data-table-order]").forEach(function (b) {
    b.onclick = function () {
      S.orderType = "dine-in"; S.tableNumber = Number(b.dataset.tableOrder);
      S.view = "home"; render(); openCart(); }; });
  app.querySelectorAll("[data-cancel-res]").forEach(function (b) {
    b.onclick = function () {
      var id = Number(b.dataset.cancelRes);
      var action = MODE === "api"
        ? api("/api/reservations/" + id + "/cancel", { method: "POST", body: {} })
        : Promise.resolve().then(function () {
            var db = localDb();
            db.reservations.forEach(function (r) { if (r.id === id) r.status = "cancelled"; });
            saveLocal(db); });
      action.then(function () { return loadUserData(); }).then(render)
        .catch(function (e) { toast(e.message); }); }; });
  var reserveForm = document.getElementById("reserveForm");
  if (reserveForm) reserveForm.onsubmit = function (ev) {
    ev.preventDefault();
    if (!S.user) { openAuth(); return; }
    var fd = new FormData(reserveForm);
    var payload = { name: fd.get("name"), phone: fd.get("phone"), date: fd.get("date"),
      time: fd.get("time"), guests: Number(fd.get("guests")),
      table_number: Number(fd.get("table_number")), occasion: fd.get("occasion") };
    var action;
    if (MODE === "api") {
      action = api("/api/reservations", { method: "POST", body: payload });
    } else {
      action = Promise.resolve().then(function () {
        var db = localDb();
        var clash = db.reservations.some(function (r) {
          return r.table_number === payload.table_number && r.date === payload.date &&
            r.time === payload.time && r.status === "confirmed"; });
        if (clash) throw new Error(S.lang === "ar"
          ? "هذه الطاولة محجوزة في هذا الوقت" : "That table is already reserved at this time");
        payload.id = ++db.nextId; payload.user_id = S.user.id; payload.status = "confirmed";
        db.reservations.push(payload);
        notifyLocal(db, S.user.id, "Table reserved", "تم حجز الطاولة",
          payload.date + " at " + payload.time, payload.date + " الساعة " + payload.time);
        saveLocal(db);
      });
    }
    action.then(function () { toast(t("reserved")); return loadUserData(); }).then(render)
      .catch(function (e) { toast(e.message); });
  };
  app.querySelectorAll("[data-star]").forEach(function (b) {
    b.onclick = function () { S.reviewRating = Number(b.dataset.star); render(); }; });
  var reviewForm = document.getElementById("reviewForm");
  if (reviewForm) reviewForm.onsubmit = function (ev) {
    ev.preventDefault();
    if (!S.user) { openAuth(); return; }
    var fd = new FormData(reviewForm);
    var payload = { item_id: Number(fd.get("item_id")), rating: S.reviewRating,
      comment: fd.get("comment") };
    var action;
    if (MODE === "api") {
      action = api("/api/reviews", { method: "POST", body: payload });
    } else {
      action = Promise.resolve().then(function () {
        var db = localDb();
        var item = db.items.filter(function (i) { return i.id === payload.item_id; })[0];
        db.reviews.unshift({ id: ++db.nextId, item_id: item.id, name_en: item.name_en,
          name_ar: item.name_ar, author: S.user.name, rating: payload.rating,
          comment: payload.comment, created_at: new Date().toISOString().slice(0, 19) });
        item.rating = round2((item.rating * item.reviews_count + payload.rating) / (item.reviews_count + 1));
        item.reviews_count++;
        saveLocal(db);
      });
    }
    action.then(function () { toast(t("reviewThanks")); return refresh(); })
      .catch(function (e) { toast(e.message); });
  };
  app.querySelectorAll("[data-toggle-item]").forEach(function (b) {
    b.onclick = function () {
      var id = Number(b.dataset.toggleItem);
      var item = S.items.filter(function (i) { return i.id === id; })[0];
      updateItem(id, { available: item.available ? 0 : 1 }); }; });
  app.querySelectorAll("[data-save-price]").forEach(function (b) {
    b.onclick = function () {
      var id = Number(b.dataset.savePrice);
      var input = app.querySelector('[data-price-input="' + id + '"]');
      updateItem(id, { price: Number(input.value) }); }; });
}
function updateItem(id, fields) {
  var action;
  if (MODE === "api") {
    action = api("/api/menu/" + id, { method: "PATCH", body: fields });
  } else {
    action = Promise.resolve().then(function () {
      var db = localDb();
      db.items.forEach(function (i) { if (i.id === id) Object.assign(i, fields); });
      saveLocal(db); });
  }
  action.then(function () { toast(t("save") + " ✓"); return refresh(); })
    .catch(function (e) { toast(e.message); });
}

/* ---------------------------------------------------------- init */
document.getElementById("langBtn").onclick = function () {
  S.lang = S.lang === "ar" ? "en" : "ar";
  localStorage.setItem("restaurantLang", S.lang);
  render();
  if (!document.getElementById("cartWrap").hidden) renderCart();
};
document.getElementById("authBtn").onclick = function () {
  if (S.user) doLogout(); else openAuth();
};
document.getElementById("cartBtn").onclick = openCart;
document.getElementById("notifyBtn").onclick = openNotifications;
document.querySelectorAll("[data-close-cart]").forEach(function (b) { b.onclick = closeCart; });
document.querySelectorAll("[data-close-modal]").forEach(function (b) { b.onclick = closeModal; });
document.querySelector(".brand").addEventListener("click", function (ev) {
  ev.preventDefault(); S.view = "home"; render();
});
document.addEventListener("click", function (ev) {
  var nav = ev.target.closest ? ev.target.closest("#mainNav [data-nav]") : null;
  if (nav) { S.view = nav.dataset.nav; render(); window.scrollTo({ top: 0, behavior: "smooth" }); }
});
/* Live refresh: poll order status so tracking and the kitchen stay current. */
setInterval(function () {
  if (!S.user || document.hidden) return;
  loadUserData().then(function () {
    updateChrome();
    if (S.view === "kitchen" || S.view === "orders") render();
    if (S.trackingId && !document.getElementById("modalWrap").hidden) openTracking(S.trackingId);
  }).catch(function () {});
}, 15000);

function boot() {
  var restore = Promise.resolve();
  if (MODE === "api" && S.token) {
    restore = api("/api/auth/me").then(function (r) { S.user = r.user; })
      .catch(function () { S.token = ""; localStorage.removeItem("restaurantToken"); });
  }
  restore.then(refresh).catch(function (e) {
    document.getElementById("app").innerHTML = '<section class="section"><div class="empty">' +
      esc(e.message) + "</div></section>";
  });
}
boot();
})();
