#!/usr/bin/env python3
"""Generate Tradoor plan images (architecture, desktop + mobile UI mockups, flow).
Run:  python3 messenger-lab/tradoor-plan/make_images.py
Output: docs/tradoor-plan/images/*.png  (regenerable, safe to re-run)
"""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "docs" / "tradoor-plan" / "images"
OUT.mkdir(parents=True, exist_ok=True)
FD = "/usr/share/fonts/truetype/dejavu/"

def F(size, bold=False):
    return ImageFont.truetype(FD + ("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"), size)

def wrap(draw, text, font, max_w):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=font) <= max_w or not cur:
            cur = t
        else:
            lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def box(d, xy, fill, outline=None, w=2, r=18):
    d.rounded_rectangle(xy, radius=r, fill=fill, outline=outline, width=w)

def txt(d, xy, s, font, fill, anchor="la", max_w=None, lh=1.25):
    x, y = xy
    if max_w:
        lines = wrap(d, s, font, max_w)
    else:
        lines = s.split("\n")
    for ln in lines:
        d.text((x, y), ln, font=font, fill=fill, anchor=anchor)
        y += int(font.size * lh)
    return y

def arrow(d, x1, y1, x2, y2, color="#334155", w=4, dashed=False):
    if dashed:
        step = 18; import math
        dist = math.hypot(x2-x1, y2-y1); ux, uy = (x2-x1)/dist, (y2-y1)/dist
        t = 0
        while t < dist:
            d.line([x1+ux*t, y1+uy*t, x1+ux*min(t+10, dist), y1+uy*min(t+10, dist)], fill=color, width=w)
            t += step
    else:
        d.line([x1, y1, x2, y2], fill=color, width=w)
    import math
    a = math.atan2(y2-y1, x2-x1)
    for da in (2.6, -2.6):
        d.line([x2, y2, x2+16*math.cos(a+da), y2+16*math.sin(a+da)], fill=color, width=w)

# ---------------------------------------------------------------- architecture
def architecture():
    W, H = 1800, 1180
    im = Image.new("RGB", (W, H), "#F4F7F5"); d = ImageDraw.Draw(im)
    txt(d, (60, 36), "TRADOOR — System Structure", F(52, True), "#0B3D2E")
    txt(d, (60, 102), "One app:  Trading  +  Community (Sharkord)  +  Courses & Payments", F(26), "#475569")
    # apps row
    apps = [("WEB APP", "Browser — app.tradoor.com"), ("MOBILE APP", "Android / iOS"), ("DESKTOP APP", "Windows / Mac / Linux")]
    for i, (t, s) in enumerate(apps):
        x = 60 + i*580
        box(d, (x, 170, x+540, 290), "#0B3D2E", "#0B3D2E", r=20)
        txt(d, (x+260, 205), t, F(34, True), "#FFFFFF", anchor="ma")
        txt(d, (x+260, 252), s, F(22), "#A7F3D0", anchor="ma")
    # shell
    box(d, (60, 350, 1740, 510), "#FFFFFF", "#0B3D2E", w=4, r=22)
    txt(d, (90, 372), "TRADOOR APP SHELL  —  one login for everything", F(32, True), "#0B3D2E")
    tabs = ["MARKETS", "CHARTS", "BACKTEST", "ORDERS", "COMMUNITY", "COURSES", "PROFILE"]
    x = 90
    for t in tabs:
        f = F(23, True); tw = d.textlength(t, font=f) + 36
        col = "#D97706" if t == "COMMUNITY" else ("#0B3D2E" if t == "COURSES" else "#E2E8F0")
        tc = "#FFFFFF" if t in ("COMMUNITY", "COURSES") else "#334155"
        box(d, (x, 425, x+tw, 475), col, None, r=12)
        d.text((x+tw/2, 450), t, font=f, fill=tc, anchor="mm")
        x += tw + 16
    txt(d, (1710, 478), "Identity: OIDC / one account", F(20), "#64748B", anchor="ra")
    for cx in (330, 900, 1470):
        arrow(d, cx, 295, cx, 345)
    # three service columns
    cols = [
        ("TRADING CORE", "#059669", ["Market data feeds", "Charts + indicators", "Backtester", "Paper / live broker orders", "Portfolio & P&L"], "Your existing engine"),
        ("COMMUNITY — Sharkord (MIT)", "#2563EB", ["Chat channels + DMs", "Voice / video / screen-share", "Files, roles, invites", "Plugins (course cards!)", "Ports 4991 + 40000"], "github.com/Sharkord/sharkord"),
        ("COURSES & PAYMENTS", "#D97706", ["Creator studio", "Lesson videos (streamed)", "Paystack / Flutterwave", "Enrolment + progress", "Certificates"], "We build this module"),
    ]
    for i, (t, c, items, foot) in enumerate(cols):
        x = 60 + i*580
        box(d, (x, 570, x+540, 930), "#FFFFFF", c, w=4, r=22)
        box(d, (x, 570, x+540, 645), c, c, r=22)
        d.rectangle([x, 620, x+540, 645], fill=c)
        txt(d, (x+270, 608), t, F(28, True), "#FFFFFF", anchor="ma")
        y = 675
        for it in items:
            d.text((x+45, y), "✓", font=F(26, True), fill=c)
            y = txt(d, (x+85, y+2), it, F(25), "#1E293B", max_w=420)
            y += 14
        txt(d, (x+270, 902), foot, F(20), "#64748B", anchor="mm")
        arrow(d, x+270, 515, x+270, 565, color=c)
    # dashed webhook arrow courses -> community
    arrow(d, 1190, 760, 1145, 760, color="#D97706", w=4, dashed=True)
    box(d, (1100, 698, 1315, 744), "#FFFBEB", "#D97706", w=2, r=10)
    txt(d, (1207, 721), "paid? grant role", F(19, True), "#92400E", anchor="mm")
    # infra strip
    box(d, (60, 975, 1740, 1105), "#0F172A", "#0F172A", r=22)
    txt(d, (90, 1000), "RUNNING IT", F(26, True), "#FACC15")
    txt(d, (90, 1042), "Docker  •  HTTPS domain (app.tradoor.com)  •  Databases (SQLite/PostgreSQL)  •  File/video storage (disk or S3)  •  Daily backups",
        F(24), "#E2E8F0", max_w=1620)
    for cx in (330, 900, 1470):
        arrow(d, cx, 935, cx, 970, color="#475569")
    im.save(OUT / "1-architecture.png")

# ---------------------------------------------------------------- desktop UI
def desktop():
    W, H = 1800, 1120
    im = Image.new("RGB", (W, H), "#E8ECEA"); d = ImageDraw.Draw(im)
    box(d, (30, 30, 1770, 1090), "#0A0F0C", "#1E293B", w=3, r=24)
    # window chrome
    for i, c in enumerate(["#F87171", "#FBBF24", "#34D399"]):
        d.ellipse([60+i*36, 58, 82+i*36, 80], fill=c)
    txt(d, (190, 56), "app.tradoor.com", F(22), "#94A3B8")
    box(d, (1480, 48, 1730, 92), "#052E22", "#065F46", w=2, r=12)
    txt(d, (1605, 70), "● Community connected", F(21, True), "#6EE7B7", anchor="mm")
    # left nav
    d.rectangle([30, 105, 330, 1090], fill="#0D1512")
    txt(d, (60, 135), "TRADOOR", F(38, True), "#FFFFFF")
    txt(d, (60, 180), "Trade  •  Learn  •  Belong", F(19), "#FACC15")
    nav = ["Markets", "Charts", "Backtest", "Orders", "COMMUNITY", "Courses", "Wallet"]
    y = 250
    for t in nav:
        if t == "COMMUNITY":
            box(d, (48, y-8, 312, y+44), "#065F46", None, r=12)
            d.text((72, y+18), t, font=F(26, True), fill="#FFFFFF", anchor="lm")
        else:
            d.text((72, y+18), t, font=F(26), fill="#CBD5E1", anchor="lm")
        y += 64
    txt(d, (60, 1010), "Adaeze — Trader", F(22, True), "#FFFFFF")
    txt(d, (60, 1042), "Trader account", F(19), "#94A3B8")
    # channels sidebar
    d.rectangle([330, 105, 650, 1090], fill="#0F1A15")
    txt(d, (365, 135), "TRADING FLOOR", F(24, True), "#FFFFFF")
    txt(d, (365, 195), "TEXT CHANNELS", F(19, True), "#64748B")
    chans = [("#announcements", False), ("#general", True), ("#charts-help", False), ("#course-chat", False)]
    y = 230
    for t, act in chans:
        if act: box(d, (350, y-6, 630, y+42), "#14532D", None, r=10)
        d.text((375, y+18), t, font=F(25, act), fill="#E7F5EC" if act else "#94A3B8", anchor="lm"); y += 56
    txt(d, (365, y+14), "VOICE", F(19, True), "#64748B"); y += 52
    box(d, (350, y-6, 630, y+42), "#1E3A5F", None, r=10)
    d.text((375, y+18), "♪ Trading Floor  · 3", font=F(24, True), fill="#BFDBFE", anchor="lm"); y += 56
    d.text((375, y+18), "♪ Live Class", font=F(24), fill="#94A3B8", anchor="lm"); y += 80
    txt(d, (365, y), "COURSES", F(19, True), "#64748B"); y += 36
    txt(d, (375, y+18), "▸ My courses (2)", F(24), "#CBD5E1", anchor="lm")
    # main chat
    txt(d, (690, 135), "# general", F(32, True), "#FFFFFF")
    txt(d, (690, 178), "Welcome traders — be kind, no signals spam.", F(21), "#94A3B8")
    # a normal message
    d.ellipse([690, 235, 742, 287], fill="#2563EB")
    txt(d, (716, 261), "B", F(26, True), "#FFFFFF", anchor="mm")
    txt(d, (762, 232), "Bola  · 09:41", F(22, True), "#FACC15")
    txt(d, (762, 264), "Gold swept liquidity — watch the 15m close.", F(24), "#E2E8F0")
    # course card
    box(d, (690, 330, 1400, 612), "#111827", "#D97706", w=3, r=20)
    box(d, (714, 354, 972, 502), "#1F2937", "#374151", w=2, r=14)
    d.text((843, 420), "▶", font=F(60, True), fill="#FACC15", anchor="mm")
    txt(d, (843, 468), "FREE PREVIEW", F(18, True), "#FACC15", anchor="ma")
    txt(d, (995, 358), "From Zero to Funded", F(32, True), "#FFFFFF")
    txt(d, (995, 404), "Psychology + Risk Mgmt", F(24), "#E2E8F0")
    txt(d, (995, 440), "by Adaeze O. · 4.9 rating (312)", F(21), "#94A3B8")
    txt(d, (995, 470), "24 lessons · 6.5 hours · Certificate", F(21), "#94A3B8")
    box(d, (714, 528, 892, 584), "#D97706", None, r=12)
    d.text((803, 556), "Buy course", font=F(24, True), fill="#FFFFFF", anchor="mm")
    box(d, (908, 528, 1088, 584), "#1F2937", "#4B5563", w=2, r=12)
    d.text((998, 556), "Free preview", font=F(22, True), fill="#E5E7EB", anchor="mm")
    txt(d, (1372, 540), "₦15,000", F(34, True), "#FACC15", anchor="rm")
    txt(d, (1372, 578), "secure · Paystack", F(18), "#94A3B8", anchor="rm")
    txt(d, (690, 632), "Shared by Adaeze to this chat — same card can go to any chat.", F(20), "#64748B")
    # second message
    d.ellipse([690, 688, 742, 740], fill="#059669")
    txt(d, (716, 714), "C", F(26, True), "#FFFFFF", anchor="mm")
    txt(d, (762, 685), "Chidi  · 09:44", F(22, True), "#FACC15")
    txt(d, (762, 717), "Just bought! See you in the live class at 7pm", F(24), "#E2E8F0")
    # input bar
    box(d, (690, 985, 1400, 1050), "#111827", "#374151", w=2, r=16)
    txt(d, (720, 1018), "Message #general …", F(24), "#64748B", anchor="lm")
    # right live panel
    box(d, (1440, 140, 1740, 560), "#111827", "#374151", w=2, r=18)
    box(d, (1440, 140, 1740, 190), "#7F1D1D", "#7F1D1D", r=18)
    d.rectangle([1440, 165, 1740, 190], fill="#7F1D1D")
    txt(d, (1590, 165), "● LIVE CLASS", F(22, True), "#FFFFFF", anchor="ma")
    # fake chart lines
    import random; random.seed(7)
    pts = [(1470+i*24, 420-((i*37) % 160)) for i in range(11)]
    d.line(pts, fill="#34D399", width=4)
    txt(d, (1590, 470), "Risk Management Q&A", F(21, True), "#FFFFFF", anchor="ma")
    txt(d, (1590, 500), "Screen share · 48 watching", F(19), "#94A3B8", anchor="ma")
    box(d, (1510, 535, 1670, 545), "#374151", None, r=5)
    txt(d, (1590, 760), "In Tradoor the", F(22), "#94A3B8", anchor="ma")
    txt(d, (1590, 790), "community lives", F(22), "#94A3B8", anchor="ma")
    txt(d, (1590, 820), "INSIDE the trading app", F(22, True), "#FFFFFF", anchor="ma")
    im.save(OUT / "2-desktop-mockup.png")

# ---------------------------------------------------------------- mobile UI
def mobile():
    W, H = 760, 1280
    im = Image.new("RGB", (W, H), "#E8ECEA"); d = ImageDraw.Draw(im)
    box(d, (150, 30, 610, 1250), "#111827", "#374151", w=4, r=48)
    box(d, (168, 60, 592, 1222), "#0A0F0C", None, r=36)
    d.ellipse([350, 78, 410, 96], fill="#374151")
    txt(d, (380, 130), "TRADOOR", F(30, True), "#FFFFFF", anchor="ma")
    txt(d, (380, 166), "Community · #general", F(21), "#FACC15", anchor="ma")
    # course card
    box(d, (195, 210, 565, 520), "#111827", "#D97706", w=3, r=20)
    box(d, (220, 235, 540, 380), "#1F2937", "#374151", w=2, r=14)
    d.text((380, 307), "▶", font=F(56, True), fill="#FACC15", anchor="mm")
    txt(d, (380, 350), "PREVIEW", F(18, True), "#FACC15", anchor="ma")
    txt(d, (220, 398), "From Zero to Funded", F(27, True), "#FFFFFF")
    txt(d, (220, 432), "24 lessons · ₦15,000", F(21), "#94A3B8")
    box(d, (220, 460, 540, 500), "#D97706", None, r=12)
    d.text((380, 480), "Buy course", font=F(23, True), fill="#FFFFFF", anchor="mm")
    # lesson list
    txt(d, (195, 555), "MY COURSE — progress 33%", F(20, True), "#94A3B8")
    box(d, (195, 588, 565, 604), "#1F2937", None, r=8)
    box(d, (195, 588, 320, 604), "#059669", None, r=8)
    lessons = [("✓  1. Welcome + mindset", "#34D399"), ("✓  2. Risk per trade", "#34D399"),
               ("▶  3. Position sizing (now)", "#FFFFFF"), ("○ 4. Journal setup", "#64748B"),
               ("○ 5. Live trading plan", "#64748B")]
    y = 635
    for t, c in lessons:
        txt(d, (200, y), t, F(23, c == "#FFFFFF"), c); y += 52
    txt(d, (380, 930), "Voice room: Trading Floor", F(22, True), "#BFDBFE", anchor="ma")
    txt(d, (380, 962), "3 people talking now", F(20), "#94A3B8", anchor="ma")
    box(d, (300, 1000, 460, 1052), "#2563EB", None, r=14)
    d.text((380, 1026), "Join voice", font=F(23, True), fill="#FFFFFF", anchor="mm")
    # bottom nav
    d.rectangle([168, 1130, 592, 1222], fill="#0D1512")
    for i, t in enumerate(["Trade", "Chat", "Learn", "Account"]):
        x = 230 + i*100
        col = "#FACC15" if t == "Chat" else "#94A3B8"
        txt(d, (x, 1176), t, F(19, t == "Chat"), col, anchor="ma")
    im.save(OUT / "3-mobile-mockup.png")

# ---------------------------------------------------------------- flow
def flow():
    W, H = 1800, 645
    im = Image.new("RGB", (W, H), "#F4F7F5"); d = ImageDraw.Draw(im)
    txt(d, (60, 36), "How a video course travels through Tradoor", F(46, True), "#0B3D2E")
    txt(d, (60, 96), "Upload once → share the card anywhere → students buy inside the chat → they learn in a private room", F(25), "#475569")
    steps = [
        ("1", "TEACHER UPLOADS", "Course studio:\nsections + lesson\nvideos + price", "#059669"),
        ("2", "SHARE THE CARD", "Post course card\ninto any chat /\nDM / channel", "#2563EB"),
        ("3", "STUDENT TAPS BUY", "Checkout inside\nTradoor (Paystack)", "#D97706"),
        ("4", "PAYMENT VERIFIED", "Server verifies\npayment — no fake\nsuccess screens", "#7C3AED"),
        ("5", "AUTO ACCESS", "Student role +\nprivate course\nchannel unlocks", "#DB2777"),
        ("6", "LEARN + CERTIFY", "Watch in order,\nprogress %, live\nclass, certificate", "#0F766E"),
    ]
    x = 35
    for n, t, s, c in steps:
        box(d, (x, 180, x+258, 450), "#FFFFFF", c, w=4, r=20)
        d.ellipse([x+89, 205, x+169, 285], fill=c)
        d.text((x+129, 245), n, font=F(38, True), fill="#FFFFFF", anchor="mm")
        txt(d, (x+129, 312), t, F(21, True), "#0F172A", anchor="ma")
        yy = 352
        for ln in s.split("\n"):
            txt(d, (x+129, yy), ln, F(21), "#475569", anchor="ma"); yy += 28
        if n != "6":
            arrow(d, x+262, 315, x+290, 315, color="#334155", w=5)
        x += 292
    txt(d, (900, 508), "Students re-share the card/link to their chats (WhatsApp, Telegram, X)", F(23), "#334155", anchor="ma")
    txt(d, (900, 538), "— same course, bought once, watched by the buyer only.", F(23), "#334155", anchor="ma")
    box(d, (150, 568, 1650, 620), "#FFFBEB", "#D97706", w=2, r=14)
    txt(d, (900, 594), "Videos stream from Tradoor (signed links) — sharing the card never copies the course.", F(21, True), "#92400E", anchor="mm")
    im.save(OUT / "4-course-flow.png")

if __name__ == "__main__":
    architecture(); desktop(); mobile(); flow()
    print("wrote:", sorted(p.name for p in OUT.glob("*.png")))
