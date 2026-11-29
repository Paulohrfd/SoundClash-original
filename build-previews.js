// Generates previews/<slug>.jpg (1200x630) for every route. Needs Playwright (dev only).
// Usage: node build-previews.js
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const E = require("./editions.js");

(async () => {
  const logo = "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "logo.png")).toString("base64");
  const bars = (n, seed) => Array.from({ length: n }, (_, i) => `<i style="height:${20 + Math.abs(Math.sin(i * 1.3 + seed)) * 70}px"></i>`).join("");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  fs.mkdirSync(path.join(__dirname, "previews"), { recursive: true });
  for (const r of E.ALL) {
    const size = r.name.length > 18 ? 62 : 76;
    const html = `<html><body style="margin:0"><div id="c" style="width:1200px;height:630px;position:relative;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:#fff;
     background:radial-gradient(circle at 78% 45%,rgba(138,77,255,.38),transparent 55%),radial-gradient(circle at 8% 95%,rgba(138,77,255,.22),transparent 45%),linear-gradient(160deg,#0b1a44,#081638 60%,#05102a)">
     <style>.card{position:absolute;width:270px;height:300px;border-radius:28px;background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.14);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px}
     .card.win{background:rgba(138,77,255,.35);border:3px solid #a77bff;box-shadow:0 20px 60px rgba(138,77,255,.45)}
     .bars{display:flex;align-items:center;gap:7px;height:100px}.bars i{display:block;width:14px;border-radius:7px;background:linear-gradient(#c4b5fd,#7c3aed)}
     .card b{font-size:26px;letter-spacing:1px}</style>
     <img src="${logo}" style="position:absolute;left:70px;top:60px;width:300px">
     <div style="position:absolute;left:70px;top:190px;padding:8px 22px;border-radius:999px;background:rgba(138,77,255,.28);border:2px solid #a77bff;font-size:26px;font-weight:800;letter-spacing:2px;color:#e9e1ff">${r.emoji} ${r.match ? "EDIÇÃO" : "MODO"}</div>
     <div style="position:absolute;left:70px;top:255px;width:520px;font-size:${size}px;font-weight:800;line-height:1.05;letter-spacing:-1px">${r.name}</div>
     <div style="position:absolute;left:72px;top:420px;font-size:28px;color:#d7dbea;line-height:1.35">Qual é a melhor?<br>Decida duelo por duelo.</div>
     <div style="position:absolute;left:70px;top:525px;padding:14px 28px;border-radius:16px;background:linear-gradient(180deg,#8a4dff,#6d28d9);font-size:26px;font-weight:800">JOGUE GRÁTIS ▶</div>
     <div class="card" style="left:620px;top:165px;transform:rotate(-5deg)"><div class="bars">${bars(9, 1)}</div><b>MÚSICA A</b></div>
     <div class="card win" style="left:880px;top:150px;transform:rotate(4deg)"><div class="bars">${bars(9, 4)}</div><b>MÚSICA B</b><span style="position:absolute;top:-34px;right:-20px;font-size:64px">🏆</span></div>
     <div style="position:absolute;left:842px;top:280px;width:84px;height:84px;border-radius:50%;background:#081638;border:3px solid #a77bff;display:grid;place-items:center;font-size:30px;font-weight:900;z-index:2">VS</div>
    </div></body></html>`;
    await page.setContent(html);
    await page.waitForTimeout(150);
    await (await page.$("#c")).screenshot({ path: path.join(__dirname, "previews", r.slug + ".jpg"), type: "jpeg", quality: 82 });
  }
  await browser.close();
  console.log("previews:", E.ALL.length);
})();
