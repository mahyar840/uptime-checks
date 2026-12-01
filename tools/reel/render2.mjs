// ریلز به سبک ریلزهای آبان (۹ آذر ۱۴۰۵): صحنه‌های تصویری واقعی‌نما (هوش مصنوعی) + نوشته‌ی درشت با کلمه‌ی برجسته
// + صحنه‌ی پایانی: حلقه‌ی نئونی، کالا، قیمت خط‌خورده، «با X ببرش!» و جعبه‌های ۴ قسط. موزیک: music.py
// استفاده: node render2.mjs spec.json out.mp4 fontsDir
// spec: { scenes:[{img:"scene1.jpg", top:"آشپزی می‌کنی؟", top2:"*دستات* بنده؟", pill:"«به دستور پخت ساده بگو»", dur:4}],
//         final:{ title:"عینک هوشمند با دستیار AI", photo:"photo.bin", old_label:"۱۹٫۵ میلیون تومن؟", price:4900000, inst:4, foot:"۴ قسط بدون سود اضافه • ترب‌پی و اسنپ‌پی", dur:5 } }
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import url from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");

const [, , specPath, outPath, fontsArg] = process.argv;
const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
const here = path.dirname(url.fileURLToPath(import.meta.url));
const fontsDir = path.resolve(fontsArg || path.join(here, "fonts"));
const W = 1080, H = 1920, FPS = 30;
const fa = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
const esc = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const hi = (s) => esc(s).replace(/\*([^*]+)\*/g, '<b class="hl">$1</b>');
const dataUrl = (p) => {
  if (!p) return "";
  if (/^https?:|^data:/.test(p)) return p;
  const b = fs.readFileSync(p);
  const ext = b.slice(0, 4).toString("latin1") === "RIFF" ? "webp" : b[0] === 0x89 ? "png" : "jpeg";
  return `data:image/${ext};base64,${b.toString("base64")}`;
};
const mil = (n) => { const m = Number(n) / 1e6; return fa((Math.round(m * 10) / 10).toString().replace(".", "٫")) + " میلیون"; };
const font = (w) => `url(data:font/ttf;base64,${fs.readFileSync(path.join(fontsDir, `Vazirmatn-${w}.ttf`)).toString("base64")})`;

// تم سازمانی (مدیر ۹ آذر): خاص‌باکس = سورمه‌ای/آبی با کمی قرمز، بدون قسط؛ ویدی‌کالا = قرمز تیره + مشکی + خاکستری، قسطی
const BR = spec.brand === "vidikala" ? "vidikala" : "khasbox";
const TH = BR === "vidikala"
  ? { acc: "#e0202e", acc2: "#ff4d57", glow: "rgba(224,32,46,.6)", bg1: "#3a0a0e", bg2: "#1a0507", bg3: "#0a0a0a", gold: "#f2f2f2", pill: "rgba(20,20,20,.75)", box: "rgba(255,255,255,.08)", brandName: "ویدی‌کالا" }
  : { acc: "#3b82f6", acc2: "#60a5fa", glow: "rgba(59,130,246,.6)", bg1: "#0f2a6b", bg2: "#0a1a3f", bg3: "#050b1c", gold: "${TH.gold}", red: "#ef233c", pill: "rgba(8,18,45,.75)", box: "rgba(255,255,255,.08)", brandName: "خاص‌باکس" };
const scenes = (spec.scenes || []).map((s, i) => ({ ...s, dur: Number(s.dur || 3.6), src: dataUrl(s.img) }));
const fin = spec.final || {};
fin.dur = Number(fin.dur || 5.5);
let t0 = 0; for (const s of scenes) { s.a = t0; t0 += s.dur; } fin.a = t0; const DUR = t0 + fin.dur;
const inst = BR === "vidikala" ? Number(fin.inst || 4) : 0; const mode = fin.type || "sale"; const per = inst ? Math.round(Number(fin.price) / inst / 10000) * 10000 : Number(fin.price || 0);
const labels = ["امروز", "ماه ۱", "ماه ۲", "ماه ۳", "ماه ۴", "ماه ۵"];

const html = `<!doctype html><html lang="fa" dir="ltr"><head><meta charset="utf-8"><style>
@font-face{font-family:V;font-weight:900;src:${font("Black")}}
@font-face{font-family:V;font-weight:800;src:${font("ExtraBold")}}
@font-face{font-family:V;font-weight:600;src:${font("SemiBold")}}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#000;font-family:V;color:#fff}
#st{position:fixed;left:0;top:0;width:${W}px;height:${H}px;overflow:hidden}
.sc{position:absolute;inset:0;opacity:0}
.sc .im{position:absolute;inset:-40px;background:center/cover no-repeat}
.sc .sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.72) 0%,rgba(0,0,0,.15) 30%,rgba(0,0,0,0) 55%,rgba(0,0,0,.55) 100%)}
.tx{position:absolute;left:60px;right:60px;direction:rtl;text-align:center;text-shadow:0 6px 30px rgba(0,0,0,.6)}
.tops{position:absolute;left:50px;right:50px;top:140px;display:flex;flex-direction:column;align-items:center;gap:10px}
.tops .tx{position:static}
.t1{font-weight:900;font-size:80px;line-height:1.3}
.t2{font-weight:900;font-size:96px;line-height:1.3}
.bt{bottom:300px;font-weight:900;font-size:92px;line-height:1.35}
.hl{color:${TH.acc};font-weight:900}
.pill{position:absolute;left:0;right:0;bottom:150px;text-align:center;direction:rtl}
.pill span{display:inline-flex;align-items:center;gap:16px;background:${TH.pill};border:2px solid rgba(255,255,255,.22);padding:18px 38px;border-radius:50px;font-weight:600;font-size:40px}
.pill span i{width:40px;height:40px;border-radius:50%;background:${TH.acc};display:inline-grid;place-items:center;font-style:normal;font-size:26px}
#fin{position:absolute;inset:0;opacity:0;background:radial-gradient(900px 900px at 50% 38%,${TH.bg1} 0%,${TH.bg2} 45%,${TH.bg3} 100%)}
#ring{position:absolute;left:190px;top:330px;width:700px;height:700px;border-radius:50%;border:10px solid ${TH.acc};box-shadow:0 0 60px ${TH.acc},inset 0 0 60px ${TH.glow}}
#prod{position:absolute;left:250px;top:390px;width:580px;height:580px;border-radius:50%;background:#fff center/78% no-repeat;box-shadow:0 30px 80px rgba(0,0,0,.6)}
#ftitle{position:absolute;left:40px;right:40px;top:150px;direction:rtl;text-align:center;font-weight:900;font-size:68px}
#old{position:absolute;left:0;right:0;top:1110px;direction:rtl;text-align:center;font-weight:900;font-size:72px;color:${TH.acc2};text-decoration:line-through;text-decoration-thickness:7px}
#big{position:absolute;left:30px;right:30px;top:1215px;direction:rtl;text-align:center;font-weight:900;font-size:104px;line-height:1.25}
#big b{color:${TH.gold}}
#boxes{position:absolute;left:0;right:0;top:1440px;display:flex;flex-direction:row-reverse;justify-content:center;gap:22px;direction:rtl}
.bx{width:200px;height:150px;border-radius:26px;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.25);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}
.bx b{font-size:50px;font-weight:900;direction:rtl}.bx b small{font-size:28px;font-weight:600}.bx s{font-size:32px;text-decoration:none;opacity:.85;font-weight:600}
.bx.on{background:${TH.acc};border-color:${TH.acc};box-shadow:0 10px 40px ${TH.glow}}
#foot{position:absolute;left:0;right:0;top:1640px;direction:rtl;text-align:center;font-weight:600;font-size:38px;opacity:.92}
#bar{position:absolute;left:0;bottom:0;height:12px;background:linear-gradient(90deg,${TH.acc},${TH.red || TH.acc2})}
</style></head><body><div id="st">
${scenes.map((s, i) => `<div class="sc" id="s${i}"><div class="im" style="background-image:url('${s.src}')"></div><div class="sh"></div>
<div class="tops">${s.top ? `<div class="tx t1" id="s${i}a">${hi(s.top)}</div>` : ""}${s.top2 ? `<div class="tx t2" id="s${i}b">${hi(s.top2)}</div>` : ""}</div>
${s.bottom ? `<div class="tx bt" id="s${i}c">${hi(s.bottom)}</div>` : ""}
${s.pill ? `<div class="pill" id="s${i}p"><span><i>✓</i>${esc(s.pill)}</span></div>` : ""}</div>`).join("\n")}
<div id="fin"><div id="ftitle">${hi(fin.title)}</div><div id="ring"></div>${fin.photo ? `<div id="prod" style="background-image:url('${dataUrl(fin.photo)}')"></div>` : `<div id="prod" style="background:rgba(255,255,255,.06);display:grid;place-items:center;font-size:380px;font-weight:900;color:${TH.acc2};text-shadow:0 0 60px ${TH.glow}">${esc(fin.icon || "؟")}</div>`}
${mode === "engage" || !inst ? (fin.old_label ? `<div id="old">${esc(fin.old_label)}</div>` : "") : `<div id="old">${esc(fin.old_label || mil(fin.price) + " تومن؟")}</div>`}
${mode === "engage" ? `<div id="big">${hi(fin.question || "")}</div>` : inst ? `<div id="big">با <b>${per >= 1e6 ? mil(per) : fa(Math.round(per / 1000)) + " هزار تومن"}</b> ببرش!</div>` : `<div id="big">فقط <b>${fa(Number(per).toLocaleString("en-US").replace(/,/g, "٬"))}</b> تومان</div>`}
<div id="boxes">${Array.from({ length: inst }, (_, i) => `<div class="bx${i === 0 ? " on" : ""}" id="x${i}"><b>${per >= 1e6 ? mil(per).replace(" میلیون", "") + "<small>م</small>" : fa(Math.round(per / 1000)) + "<small> هزار</small>"}</b><s>${labels[i]}</s></div>`).join("")}</div>
<div id="foot">${esc(fin.foot || (mode === "engage" ? "نظرت رو کامنت کن 👇 • " + TH.brandName : inst ? "۴ قسط بدون سود اضافه • ترب‌پی و اسنپ‌پی" : "لینک خرید در بیو • " + TH.brandName))}</div></div>
<div id="bar"></div></div>
<script>
const SC=${JSON.stringify(scenes.map((s) => ({ a: s.a, d: s.dur })))};const FA=${fin.a},FD=${fin.dur},D=${DUR};
const E=(id)=>document.getElementById(id);const cl=(x)=>Math.max(0,Math.min(1,x));const ease=(x)=>1-Math.pow(1-cl(x),3);
const back=(x)=>{x=cl(x);const c=1.70158;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
function S(id,o,tf){const e=E(id);if(!e)return;e.style.opacity=o;e.style.transform=tf||'none'}
window.R=function(t){
  SC.forEach((s,i)=>{const x=t-s.a,fi=.35;const o=Math.min(cl((x+fi)/fi*1.0),cl((s.d+fi-x)/fi));
    const e=E('s'+i);e.style.opacity=(t>=s.a-fi&&t<=s.a+s.d+fi)?o:0;
    const k=cl(x/s.d);e.querySelector('.im').style.transform='scale('+(1.0+0.12*k)+') translate('+((i%2?-1:1)*18*k)+'px,'+(-14*k)+'px)';
    S('s'+i+'a',ease(x/.35),'translateY('+(-40*(1-ease(x/.4)))+'px)');
    S('s'+i+'b',ease((x-.35)/.35),'scale('+(0.7+0.3*back((x-.35)/.45))+')');
    S('s'+i+'c',ease((x-.25)/.35),'translateY('+(50*(1-ease((x-.25)/.45)))+'px)');
    S('s'+i+'p',ease((x-.7)/.35),'translateY('+(30*(1-ease((x-.7)/.4)))+'px)');});
  const y=t-FA;E('fin').style.opacity=cl((y+.35)/.35);
  S('ftitle',ease(y/.4),'translateY('+(-40*(1-ease(y/.4)))+'px)');
  S('ring',ease(y/.5),'scale('+(0.6+0.4*back(y/.6))+') rotate('+(y*20)+'deg)');
  E('ring').style.boxShadow='0 0 '+(50+20*Math.sin(y*6))+'px ${TH.acc}, inset 0 0 60px ${TH.glow}';
  S('prod',ease((y-.15)/.5),'scale('+(0.7+0.3*back((y-.15)/.6))+')');
  S('old',ease((y-.6)/.4),'none');S('big',ease((y-1.0)/.4),'scale('+(0.75+0.25*back((y-1.0)/.5))+')');
  for(let i=0;i<${inst};i++)S('x'+i,ease((y-1.5-i*.15)/.35),'translateY('+(40*(1-ease((y-1.5-i*.15)/.4)))+'px)');
  S('foot',ease((y-2.3)/.4),'none');
  E('bar').style.width=(100*t/D)+'%';
};
</script></body></html>`;

const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "reel2-"));
const htmlPath = path.join(tmp, "reel.html"); fs.writeFileSync(htmlPath, html);
const wav = path.join(tmp, "music.wav");
execFileSync("python3", [path.join(here, "music.py"), wav, String(DUR)], { stdio: "inherit" });
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.goto("file://" + htmlPath, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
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
await browser.close(); fs.rmSync(tmp, { recursive: true, force: true });
console.log("ok", outPath, fs.statSync(outPath).size, "sec", DUR);
