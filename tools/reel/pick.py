# انتخاب کالای ریلز روزانه از فروشگاه عمومی ویدی‌کالا (Store API، بدون کلید) — ۱۱ آذر ۱۴۰۵
# خروجی: spec.json (برای render.mjs)، plan.json (برای برنامه‌ی اینستاگرام)، به‌روزرسانی used.json
import json, os, re, sys, time, urllib.request, datetime, html

H = os.path.dirname(os.path.abspath(__file__))
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64)", "Accept": "application/json"}

def get(u):
    return json.loads(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40).read().decode("utf-8"))

used_p = os.path.join(H, "used.json")
used = json.load(open(used_p)) if os.path.exists(used_p) else []
cands = []
for page in (1, 2, 3):
    try:
        a = get("https://vidikala.com/wp-json/wc/store/v1/products?per_page=50&page=%d&orderby=popularity&order=desc&stock_status=instock" % page)
    except Exception as e:
        print("err", e); break
    if not a: break
    cands += a
    time.sleep(1)

def price(p):
    pr = p.get("prices") or {}
    mu = int(pr.get("currency_minor_unit") or 0)
    f = lambda v: int(int(v or 0) / (10 ** mu)) if v else 0
    return f(pr.get("price")), f(pr.get("regular_price"))

def clean(s):
    s = re.sub(r"<[^>]+>", " ", html.unescape(s or ""))
    return re.sub(r"\s+", " ", s).strip()

pick = None
for p in cands:
    if str(p.get("id")) in used: continue
    if not p.get("images") or not p.get("is_in_stock", True): continue
    pr, reg = price(p)
    if pr < 300000: continue
    pick = p; break
if not pick:
    used = []; pick = next((p for p in cands if p.get("images")), None)
if not pick:
    print("no product"); sys.exit(1)

pr, reg = price(pick)
cur = (pick.get("prices") or {}).get("currency_suffix") or ""
unit = "تومان"
name = clean(pick.get("name"))[:70]
desc = clean(pick.get("short_description") or pick.get("description"))
bul = [x.strip(" .،") for x in re.split(r"[.؛\n•\-–]| \| ", desc) if 6 <= len(x.strip()) <= 42][:3]
if len(bul) < 3:
    bul = (bul + ["ارسال سریع به سراسر کشور", "ضمانت اصالت و سلامت کالا", "خرید قسطی بدون پیش‌پرداخت سنگین"])[:3]
fmt = lambda n: "{:,}".format(n).replace(",", "٬")
spec = {
    "hook": ["پیشنهاد امروز", "ویدی‌کالا"],
    "title": name,
    "photo": pick["images"][0]["src"],
    "bullets": bul,
    "price": fmt(pr) + " " + unit,
    "cta": "خرید قسطی — لینک در بایو",
    "brand": "vidikala",
}
if reg and reg > pr: spec["old_price"] = fmt(reg) + " " + unit; spec["badge"] = "%d٪ تخفیف" % round((reg - pr) * 100 / reg)
teh = datetime.datetime.utcnow() + datetime.timedelta(hours=3, minutes=30)
pub = datetime.datetime(teh.year, teh.month, teh.day, 19, 30) - datetime.timedelta(hours=3, minutes=30)
plan = {
    "title": "ریلز: " + name[:60],
    "caption": name + "\n\n" + "\n".join("✅ " + b for b in bul) + "\n\n💰 قیمت: " + fmt(pr) + " تومان" + (("\n(قبل: " + fmt(reg) + ")") if reg and reg > pr else "") + "\n🛒 خرید نقد و قسطی از ویدی‌کالا — لینک در بایو\n\n#ویدی_کالا #خرید_قسطی #خرید_آنلاین",
    "pub_at": int(pub.replace(tzinfo=datetime.timezone.utc).timestamp() * 1000),
    "brand": "vidikala",
}
used.append(str(pick["id"]))
json.dump(used[-200:], open(used_p, "w"))
json.dump(spec, open(os.path.join(H, "spec_daily.json"), "w"), ensure_ascii=False)
json.dump(plan, open(os.path.join(H, "plan_daily.json"), "w"), ensure_ascii=False)
print("picked", pick["id"], name, pr)
