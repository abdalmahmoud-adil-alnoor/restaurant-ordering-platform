#!/usr/bin/env python3
"""Generate premium preview images with PIL.

Developed by Abdalmahmoud Adil Alnoor Suliman.
"""
import math
import os

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(ROOT, "assets")
os.makedirs(ASSETS, exist_ok=True)

BG = (20, 16, 13)
CARD = (38, 29, 21)
CARD2 = (48, 37, 26)
LINE = (84, 63, 42)
TEXT = (247, 239, 228)
MUTED = (201, 184, 163)
AMBER = (240, 166, 60)
AMBER2 = (255, 207, 125)
COPPER = (217, 111, 50)
GREEN = (87, 184, 122)
BLUE = (90, 167, 214)

SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
SANS_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
ARABIC = "/usr/share/fonts/truetype/noto/NotoSansArabic-Regular.ttf"
ARABIC_B = "/usr/share/fonts/truetype/noto/NotoSansArabic-Bold.ttf"
if not os.path.exists(ARABIC_B):
    ARABIC_B = ARABIC


def font(path, size):
    return ImageFont.truetype(path, size)


def rounded(draw, box, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def gradient(img, top, bottom):
    draw = ImageDraw.Draw(img)
    for y in range(img.height):
        t = y / img.height
        draw.line([(0, y), (img.width, y)],
                  fill=tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))


def plate(draw, cx, cy, r, hue_colors):
    draw.ellipse([cx - r, cy - r * 0.72, cx + r, cy + r * 0.72], fill=(243, 231, 211))
    draw.ellipse([cx - r * 0.78, cy - r * 0.54, cx + r * 0.78, cy + r * 0.54], fill=(231, 215, 189))
    draw.ellipse([cx - r * 0.58, cy - r * 0.38, cx + r * 0.58, cy + r * 0.38], fill=hue_colors[0])
    draw.ellipse([cx - r * 0.42, cy - r * 0.34, cx + r * 0.05, cy + r * 0.05], fill=hue_colors[1])
    draw.ellipse([cx + r * 0.08, cy - r * 0.22, cx + r * 0.5, cy + r * 0.18], fill=hue_colors[2])
    for dx, dy, c in [(-0.3, -0.18, (200, 70, 50)), (0.32, -0.2, (90, 150, 80)),
                      (0.02, -0.3, (245, 200, 90)), (-0.05, 0.12, (120, 170, 90))]:
        x, y = cx + dx * r, cy + dy * r
        draw.ellipse([x - 9, y - 9, x + 9, y + 9], fill=c)
    for dx in (-22, 18):
        draw.arc([cx + dx - 14, cy - r * 0.95, cx + dx + 14, cy - r * 0.45],
                 start=300, end=80, fill=(220, 205, 185), width=4)


def credit(draw, width, y):
    draw.text((60, y), "Developed by Abdalmahmoud Adil Alnoor Suliman",
              font=font(SANS_B, 27), fill=AMBER2)
    ar = "عبدالمحمود عادل النور سليمان"
    f = font(ARABIC_B, 27)
    w = draw.textlength(ar, font=f)
    draw.text((width - 60 - w, y - 2), ar, font=f, fill=TEXT, direction="rtl", language="ar")


def preview():
    img = Image.new("RGB", (1600, 1000), BG)
    gradient(img, (42, 29, 18), BG)
    d = ImageDraw.Draw(img, "RGBA")
    for cx, cy, r, col in [(1450, 60, 340, (240, 166, 60, 36)), (80, 920, 300, (217, 111, 50, 30))]:
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col)
    # header bar
    rounded(d, [48, 40, 1552, 122], 22, (28, 21, 16), LINE, 2)
    d.ellipse([72, 56, 122, 106], outline=AMBER, width=4)
    d.ellipse([86, 70, 108, 92], outline=AMBER2, width=3)
    d.text((140, 56), "Saffron House", font=font(SANS_B, 30), fill=TEXT)
    d.text((140, 90), "Restaurant Ordering Platform", font=font(SANS, 18), fill=MUTED)
    for i, label in enumerate(["Menu", "My orders", "Reservations", "Kitchen", "Manager"]):
        x = 560 + i * 148
        if i == 0:
            rounded(d, [x - 14, 60, x + 92, 102], 21, (62, 44, 26), LINE)
        d.text((x, 68), label, font=font(SANS, 20), fill=AMBER2 if i == 0 else MUTED)
    rounded(d, [1360, 58, 1528, 104], 23, AMBER)
    d.text((1392, 68), "Cart · 3", font=font(SANS_B, 21), fill=(42, 26, 8))
    # hero copy
    d.text((60, 168), "RIYADH · DELIVERY, PICKUP AND DINE IN", font=font(SANS_B, 19), fill=AMBER)
    d.text((60, 204), "Order food worth", font=font(SANS_B, 62), fill=TEXT)
    d.text((60, 272), "remembering", font=font(SANS_B, 62), fill=AMBER2)
    lines = ["36 dishes with modifiers, live tracking,",
             "kitchen display, table QR ordering,",
             "reservations, loyalty and analytics.",
             "Arabic RTL and English, prices in SAR."]
    for i, line in enumerate(lines):
        d.text((60, 362 + i * 34), line, font=font(SANS, 25), fill=MUTED)
    rounded(d, [60, 516, 336, 574], 29, AMBER)
    d.text((92, 530), "Browse the menu", font=font(SANS_B, 22), fill=(42, 26, 8))
    rounded(d, [354, 516, 554, 574], 29, CARD, LINE, 2)
    d.text((396, 530), "Book a table", font=font(SANS_B, 22), fill=TEXT)
    # stats
    for i, (value, label) in enumerate([("36", "dishes"), ("1,084+", "demo orders"),
                                        ("4.8", "avg rating"), ("32 min", "delivery")]):
        x = 60 + i * 196
        rounded(d, [x, 612, x + 178, 716], 18, CARD, LINE)
        d.text((x + 20, 630), value, font=font(SANS_B, 34), fill=AMBER2)
        d.text((x + 20, 676), label, font=font(SANS, 19), fill=MUTED)
    # dish cards right
    dishes = [("Chicken Kabsa", "كبسة دجاج", "48 SAR", [(214, 132, 52), (238, 176, 84), (170, 96, 44)]),
              ("Mixed Grill", "مشكل مشويات", "96 SAR", [(178, 84, 52), (220, 130, 70), (120, 140, 80)]),
              ("Kunafa Cheese", "كنافة بالجبن", "32 SAR", [(238, 190, 96), (250, 216, 140), (110, 160, 90)])]
    for i, (en, ar, price, colors) in enumerate(dishes):
        x = 880 + (i % 2) * 330
        y = 168 + (i // 2) * 318 if i < 2 else 486
        if i == 2:
            x = 880
        rounded(d, [x, y, x + 310, y + 296], 24, CARD, LINE, 2)
        plate(d, x + 155, y + 112, 104, colors)
        d.text((x + 24, y + 196), en, font=font(SANS_B, 25), fill=TEXT)
        f = font(ARABIC, 20)
        d.text((x + 24, y + 224), ar, font=f, fill=MUTED, direction="rtl", language="ar")
        d.text((x + 24, y + 260), price, font=font(SANS_B, 24), fill=AMBER2)
        rounded(d, [x + 216, y + 250, x + 286, y + 288], 19, AMBER)
        d.text((x + 238, y + 257), "Add", font=font(SANS_B, 19), fill=(42, 26, 8))
    # kitchen panel
    x, y = 1210, 486
    rounded(d, [x, y, x + 330, y + 296], 24, (30, 24, 18), LINE, 2)
    d.text((x + 24, y + 20), "Kitchen queue", font=font(SANS_B, 25), fill=AMBER2)
    rows = [("ORD-1085", "Preparing", AMBER), ("ORD-1086", "Ready", BLUE),
            ("ORD-1087", "Confirmed", GREEN), ("ORD-1088", "Received", COPPER)]
    for i, (code, status, col) in enumerate(rows):
        yy = y + 70 + i * 54
        rounded(d, [x + 20, yy, x + 310, yy + 42], 12, CARD2)
        d.ellipse([x + 34, yy + 14, x + 48, yy + 28], fill=col)
        d.text((x + 60, yy + 8), code, font=font(SANS_B, 19), fill=TEXT)
        w = d.textlength(status, font=font(SANS, 18))
        d.text((x + 296 - w, yy + 9), status, font=font(SANS, 18), fill=MUTED)
    # sales bars bottom left
    rounded(d, [60, 748, 842, 916], 20, CARD, LINE)
    d.text((88, 766), "Sales by day, SAR", font=font(SANS_B, 22), fill=TEXT)
    values = [0.42, 0.55, 0.48, 0.7, 0.62, 0.9, 0.78, 1.0, 0.84, 0.95]
    for i, v in enumerate(values):
        bx = 96 + i * 72
        bh = int(76 * v)
        rounded(d, [bx, 892 - bh, bx + 42, 892], 7, AMBER if i % 2 else COPPER)
    credit(d, 1600, 946)
    img.save(os.path.join(ASSETS, "premium-preview.png"))
    print("premium-preview.png", img.size)


def features():
    img = Image.new("RGB", (1600, 1000), BG)
    gradient(img, (38, 27, 18), BG)
    d = ImageDraw.Draw(img, "RGBA")
    d.ellipse([1280, -220, 1820, 320], fill=(240, 166, 60, 32))
    d.text((60, 52), "Restaurant Ordering Platform", font=font(SANS_B, 54), fill=TEXT)
    d.text((60, 122), "Everything a modern restaurant needs, in Arabic and English",
           font=font(SANS, 27), fill=MUTED)
    ar_title = "منصة طلبات مطاعم فاخرة بالعربية والإنجليزية"
    f = font(ARABIC_B, 30)
    d.text((60, 164), ar_title, font=f, fill=AMBER2, direction="rtl", language="ar")
    cards = [
        ("Rich menu", "قائمة غنية", "36 dishes, 8 categories,\nmodifiers, search and filters", AMBER),
        ("Cart and checkout", "السلة والدفع", "Delivery, pickup and dine in\nwith coupons and loyalty", COPPER),
        ("Live tracking", "تتبع مباشر", "Six status steps with\nnotifications at every stage", GREEN),
        ("Kitchen display", "شاشة المطبخ", "Queue columns the whole\nkitchen can work from", BLUE),
        ("Table QR ordering", "طلب برمز الطاولة", "12 tables, each with its\nown QR ordering code", AMBER2),
        ("Reservations", "حجز الطاولات", "Date, time, guests, area\nand occasion with clash checks", (200, 130, 200)),
        ("Loyalty and reviews", "الولاء والتقييمات", "Points on every order and\nstar reviews per dish", (240, 120, 110)),
        ("Manager analytics", "تحليلات المدير", "Sales, peak hours, top dishes\nand menu price control", (120, 210, 190)),
    ]
    for i, (en, ar, body, col) in enumerate(cards):
        x = 60 + (i % 4) * 378
        y = 246 + (i // 4) * 300
        rounded(d, [x, y, x + 356, y + 272], 24, CARD, LINE, 2)
        d.ellipse([x + 26, y + 26, x + 86, y + 86], fill=col)
        # simple plate glyph inside the disc
        d.ellipse([x + 40, y + 42, x + 72, y + 70], outline=(42, 26, 8), width=4)
        d.ellipse([x + 50, y + 50, x + 62, y + 62], fill=(42, 26, 8))
        d.text((x + 26, y + 104), en, font=font(SANS_B, 27), fill=TEXT)
        d.text((x + 26, y + 140), ar, font=font(ARABIC, 24), fill=AMBER2,
               direction="rtl", language="ar")
        for j, line in enumerate(body.split("\n")):
            d.text((x + 26, y + 190 + j * 32), line, font=font(SANS, 21), fill=MUTED)
    credit(d, 1600, 946)
    img.save(os.path.join(ASSETS, "premium-features.png"))
    print("premium-features.png", img.size)


if __name__ == "__main__":
    preview()
    features()
