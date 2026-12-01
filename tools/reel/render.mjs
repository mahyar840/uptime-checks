// سازنده‌ی ریلز باکیفیت خاص‌باکس (۹ آذر ۱۴۰۵) — Playwright فریم‌به‌فریم + ffmpeg + موزیک ساخته‌شده با کد
// استفاده: node render.mjs spec.json out.mp4 [fontsDir]
// spec: { hook:["خط۱","خط۲"], title, photo (url یا مسیر فایل), bullets:[..3], price, old_price?, badge?, cta?, brand? }
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import url from "node:url";

const [, , specPath, outPath, fontsArg] = process.argv;
const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
const here = path.dirname(url.fileURLToPath(import.meta.url));
const fontsDir = path.resolve(fontsArg || path.join(here, "fonts"));
const W = 1080, H = 1920, FPS = 30, DUR = Number(spec.duration || 15);
const fa = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
const money = (n) => fa(Number(n).toLocaleString("en-US").replace(/,/g, "٬"));
const esc = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

let photo = spec.photo || "";
if (photo && !/^https?:|^data:/.test(photo)) {
  const b = fs.readFileSync(photo);
  const ext = b.slice(0, 4).toString("latin1") === "RIFF" ? "webp" : b[0] === 0x89 ? "png" : b.slice(0, 5).toString().startsWith("<svg") ? "svg+xml" : "jpeg";
  photo = `data:image/${ext};base64,${b.toString("base64")}`;
}
const font = (w) => `url(data:font/ttf;base64,${fs.readFileSync(path.join(fontsDir, `Vazirmatn-${w}.ttf`)).toString("base64")})`;
const brand = spec.brand || "خاص‌باکس";
const bullets = (spec.bullets || []).slice(0, 3);

const html = `<!doctype html><html lang="fa" dir="ltr"><head><meta charset="utf-8"><style>
@font-face{font-family:V;font-weight:900;src:${font("Black")}}
@font-face{font-family:V;font-weight:700;src:${font("Bold")}}
@font-face{font-family:V;font-weight:500;src:${font("Medium")}}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;font-family:V;color:#fff;background:#0b1020}
#st{position:fixed;left:0;top:0;width:${W}px;height:${H}px;overflow:hidden}
.el,.chip{direction:rtl}
#bg{position:absolute;inset:0;background:radial-gradient(1200px 900px at 80% 10%,#1d3b8a 0%,transparent 60%),radial-gradient(1000px 900px at 10% 90%,#7a1fa2 0%,transparent 55%),linear-gradient(160deg,#0b1020,#111a3a 60%,#0b1020)}
.blob{position:absolute;border-radius:50%;filter:blur(60px);opacity:.55}
#b1{width:620px;height:620px;background:#ff7a18;left:-120px;top:240px}
#b2{width:520px;height:520px;background:#00d4ff;right:-140px;top:1100px}
.el{position:absolute;left:0;right:0;text-align:center;will-change:transform,opacity}
#brand{top:90px;font-weight:700;font-size:40px;letter-spacing:0;opacity:.95}
#brand span{background:linear-gradient(90deg,#ff7a18,#ffb347);color:#111;padding:10px 30px;border-radius:40px}
.hook{font-weight:900;font-size:112px;line-height:1.25;text-shadow:0 12px 40px rgba(0,0,0,.45)}
#h1{top:620px} #h2{top:780px;color:#ffb347}
#card{left:140px;right:140px;top:430px;height:800px;border-radius:60px;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.18);box-shadow:0 40px 120px rgba(0,0,0,.5);overflow:hidden;backdrop-filter:blur(6px)}
#card .ph{position:absolute;inset:40px;background:#fff center/contain no-repeat url('${photo}');border-radius:40px}
#title{top:1290px;padding:0 70px;font-weight:900;font-size:66px;line-height:1.35}
.chip{right:90px;left:90px;height:150px;border-radius:40px;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.2);display:flex;align-items:center;gap:30px;padding:0 44px;font-weight:700;font-size:52px;text-align:right}
.chip i{flex:none;width:84px;height:84px;border-radius:50%;background:linear-gradient(135deg,#22c55e,#16a34a);display:grid;place-items:center;font-style:normal;font-size:52px;font-weight:900}
#c1{top:1000px} #c2{top:1190px} #c3{top:1380px}
#mini{left:330px;right:330px;top:330px;height:520px;border-radius:44px;background:#fff center/contain no-repeat url('${photo}');box-shadow:0 30px 90px rgba(0,0,0,.5)}
#old{top:620px;font-weight:500;font-size:64px;opacity:.75;text-decoration:line-through;text-decoration-color:#ff4d4d;text-decoration-thickness:6px}
#price{top:720px;font-weight:900;font-size:150px;line-height:1.1;color:#ffd166;text-shadow:0 10px 50px rgba(255,209,102,.35)}
#unit{top:900px;font-weight:700;font-size:56px}
#badge{top:1060px}
#badge span{display:inline-block;background:linear-gradient(90deg,#22c55e,#10b981);padding:26px 60px;border-radius:60px;font-weight:900;font-size:62px;box-shadow:0 20px 60px rgba(16,185,129,.35)}
#cta{top:1300px;font-weight:900;font-size:70px}
#cta2{top:1410px;font-weight:500;font-size:46px;opacity:.9}
#bar{position:absolute;left:0;bottom:0;height:14px;background:linear-gradient(90deg,#ff7a18,#ffd166)}
</style></head><body><div id="st">
<div id="bg"></div><div class="blob" id="b1"></div><div class="blob" id="b2"></div>
<div class="el" id="brand"><span>${esc(brand)}</span></div>
<div class="el hook" id="h1">${esc((spec.hook || [])[0] || "")}</div>
<div class="el hook" id="h2">${esc((spec.hook || [])[1] || "")}</div>
<div class="el" id="card"><div class="ph"></div></div>
<div class="el" id="title">${esc(spec.title)}</div>
<div class="el" id="mini"></div>
${bullets.map((b, i) => `<div class="el chip" id="c${i + 1}"><i>✓</i><div>${esc(b)}</div></div>`).join("")}
${spec.old_price ? `<div class="el" id="old">${money(spec.old_price)} تومان</div>` : ""}
<div class="el" id="price">${money(spec.price)}</div>
<div class="el" id="unit">تومان</div>
<div class="el" id="badge"><span>${esc(spec.badge || "۴ قسط، بدون سود")}</span></div>
<div class="el" id="cta">${esc(spec.cta || "همین حالا سفارش بده 👇")}</div>
<div class="el" id="cta2">${esc(spec.cta2 || "لینک خرید در بیو • khasbox.com")}</div>
<div id="bar"></div></div>
<script>
const E=(id)=>document.getElementById(id);
const cl=(x)=>Math.max(0,Math.min(1,x));
const ease=(x)=>1-Math.pow(1-cl(x),3);
const back=(x)=>{x=cl(x);const c=1.70158;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
// پنجره‌ی هر بخش: [شروع، پایان]؛ ورود/خروج ۰٫۴ ثانیه
function win(t,a,b,io=.4){if(t<a||t>b)return 0;return Math.min(ease((t-a)/io),ease((b-t)/io))}
function set(id,o,tf){const e=E(id);if(!e)return;e.style.opacity=o;e.style.transform=tf||"none"}
window.R=function(t){
  const D=${DUR};
  E('b1').style.transform='translate('+(Math.sin(t*.7)*80)+'px,'+(Math.cos(t*.5)*120)+'px)';
  E('b2').style.transform='translate('+(Math.cos(t*.6)*90)+'px,'+(Math.sin(t*.8)*100)+'px)';
  set('brand',1,'translateY('+(-20*(1-ease(t/.6)))+'px)');
  // ۱) قلاب
  const h=win(t,0,3.0);
  set('h1',h,'scale('+(0.6+0.4*back((t-0.1)/.5))+')');
  set('h2',win(t,0.35,3.0),'scale('+(0.6+0.4*back((t-0.45)/.5))+')');
  // ۲) کالا
  const p=win(t,2.7,7.2,.5);
  set('card',p,'translateY('+(220*(1-ease((t-2.7)/.6)))+'px) scale('+(1+0.05*cl((t-2.7)/4.5))+') rotate('+(-2+2*ease((t-2.7)/.8))+'deg)');
  set('title',win(t,3.1,7.2,.5),'translateY('+(60*(1-ease((t-3.1)/.5)))+'px)');
  // ۳) ویژگی‌ها
  set('mini',win(t,7.0,11.8,.5),'scale('+(0.85+0.15*back((t-7.0)/.6))+')');
  for(let i=1;i<=3;i++){const s=7.4+(i-1)*.7;set('c'+i,win(t,s,11.8,.45),'translateX('+(-500*(1-ease((t-s)/.5)))+'px)')}
  // ۴) قیمت و دعوت به خرید
  const q=11.6;
  set('old',win(t,q,D+1,.4),'none');
  set('price',win(t,q+.2,D+1,.4),'scale('+(0.5+0.5*back((t-q-.2)/.55))+')');
  set('unit',win(t,q+.4,D+1,.4),'none');
  set('badge',win(t,q+.8,D+1,.4),'scale('+(0.7+0.3*back((t-q-.8)/.5))+')');
  set('cta',win(t,q+1.4,D+1,.4),'translateY('+(40*(1-ease((t-q-1.4)/.5)))+'px)');
  set('cta2',win(t,q+1.7,D+1,.4),'none');
  E('bar').style.width=(100*t/D)+'%';
};
</script></body></html>`;

const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "reel-"));
const htmlPath = path.join(tmp, "reel.html");
fs.writeFileSync(htmlPath, html);
const wav = path.join(tmp, "music.wav");
execFileSync("python3", [path.join(here, "music.py"), wav, String(DUR)], { stdio: "inherit" });

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.goto("file://" + htmlPath, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);

const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-i", wav,
  "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", String(FPS),
  "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", outPath], { stdio: ["pipe", "inherit", "inherit"] });
const N = Math.round(DUR * FPS);
for (let i = 0; i < N; i++) {
  await page.evaluate((t) => window.R(t), i / FPS);
  const buf = await page.screenshot({ type: "jpeg", quality: 92 });
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
}
ff.stdin.end();
await new Promise((r, j) => ff.on("close", (c) => (c === 0 ? r() : j(new Error("ffmpeg " + c)))));
await browser.close();
fs.rmSync(tmp, { recursive: true, force: true });
console.log("ok", outPath, fs.statSync(outPath).size);
