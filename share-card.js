/* Result image for sharing (story format, 1080x1920), drawn with canvas.
   No external library: works offline and looks the same on every phone. */
(() => {
  "use strict";

  const SITE = "soundclash.site";
  const W = 1080;
  const H = 1920;
  const FONT = "Arial, Helvetica, sans-serif";
  const MODE_LABEL = {
    brazil: "MÚSICAS BRASILEIRAS",
    international: "MÚSICAS INTERNACIONAIS",
    general: "MÚSICAS GERAIS"
  };

  const logo = new Image();
  logo.src = "logo.png";
  const logoReady = new Promise(resolve => {
    if (logo.complete && logo.naturalWidth) resolve();
    logo.onload = () => resolve();
    logo.onerror = () => resolve();
  });

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Break text into lines that fit `maxWidth`, shrinking the font until it fits in `maxLines`.
  function fitLines(ctx, text, maxWidth, startSize, minSize, maxLines, weight = "bold") {
    for (let size = startSize; size >= minSize; size -= 4) {
      ctx.font = `${weight} ${size}px ${FONT}`;
      const words = String(text).split(/\s+/);
      const lines = [];
      let line = "";
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width <= maxWidth) line = test;
        else { if (line) lines.push(line); line = word; }
      }
      if (line) lines.push(line);
      if (lines.length <= maxLines && lines.every(l => ctx.measureText(l).width <= maxWidth)) return { lines, size };
    }
    // Still too long: cut the last line with an ellipsis.
    ctx.font = `${weight} ${minSize}px ${FONT}`;
    const words = String(text).split(/\s+/);
    const lines = [];
    let line = "";
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth) line = test;
      else { lines.push(line); line = word; }
      if (lines.length === maxLines) break;
    }
    if (lines.length < maxLines && line) lines.push(line);
    let last = lines[maxLines - 1] || "";
    while (last && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
    lines[maxLines - 1] = `${last}…`;
    return { lines: lines.slice(0, maxLines), size: minSize };
  }

  function ellipsize(ctx, text, maxWidth) {
    let out = String(text);
    if (ctx.measureText(out).width <= maxWidth) return out;
    while (out && ctx.measureText(`${out}…`).width > maxWidth) out = out.slice(0, -1);
    return `${out}…`;
  }

  function drawTrophy(ctx, cx, cy, s) {
    const gold = ctx.createLinearGradient(cx - s, cy - s, cx + s, cy + s);
    gold.addColorStop(0, "#ffe58a");
    gold.addColorStop(.5, "#f5b82e");
    gold.addColorStop(1, "#c9861a");
    ctx.save();
    ctx.shadowColor = "rgba(245,184,46,.55)";
    ctx.shadowBlur = 60;
    ctx.fillStyle = gold;
    // cup
    ctx.beginPath();
    ctx.moveTo(cx - s * .62, cy - s * .7);
    ctx.lineTo(cx + s * .62, cy - s * .7);
    ctx.quadraticCurveTo(cx + s * .6, cy + s * .25, cx, cy + s * .35);
    ctx.quadraticCurveTo(cx - s * .6, cy + s * .25, cx - s * .62, cy - s * .7);
    ctx.fill();
    ctx.shadowBlur = 0;
    // handles
    ctx.strokeStyle = gold;
    ctx.lineWidth = s * .12;
    ctx.beginPath(); ctx.arc(cx - s * .62, cy - s * .38, s * .26, Math.PI * .5, Math.PI * 1.5); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + s * .62, cy - s * .38, s * .26, -Math.PI * .5, Math.PI * .5); ctx.stroke();
    // stem and base
    ctx.fillRect(cx - s * .1, cy + s * .3, s * .2, s * .32);
    roundRect(ctx, cx - s * .42, cy + s * .58, s * .84, s * .2, s * .06); ctx.fill();
    // shine
    ctx.fillStyle = "rgba(255,255,255,.45)";
    ctx.beginPath(); ctx.ellipse(cx - s * .28, cy - s * .38, s * .08, s * .24, -.25, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawBackground(ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0b1a44");
    bg.addColorStop(.55, "#081638");
    bg.addColorStop(1, "#05102a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    for (const [x, y, r, a] of [[W * .5, 640, 620, .32], [W * .1, 1500, 520, .16], [W * .95, 260, 420, .14]]) {
      const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
      glow.addColorStop(0, `rgba(138,77,255,${a})`);
      glow.addColorStop(1, "rgba(138,77,255,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
    }
    // sound-bar motif at the bottom
    ctx.fillStyle = "rgba(138,77,255,.10)";
    for (let i = 0; i < 27; i++) {
      const h = 40 + Math.abs(Math.sin(i * 1.7)) * 150;
      roundRect(ctx, 20 + i * 40, H - 40 - h, 24, h, 12);
      ctx.fill();
    }
  }

  function drawMatch(ctx, y, a, b, winner, big) {
    const x = 90, w = W - 180, h = big ? 120 : 92, gap = big ? 70 : 56;
    const half = (w - gap) / 2;
    const items = [[a, x], [b, x + half + gap]];
    for (const [track, left] of items) {
      if (!track) continue;
      const won = winner && track.title === winner.title && track.artist === winner.artist;
      roundRect(ctx, left, y, half, h, 22);
      ctx.fillStyle = won ? "rgba(138,77,255,.38)" : "rgba(255,255,255,.06)";
      ctx.fill();
      ctx.lineWidth = won ? 4 : 2;
      ctx.strokeStyle = won ? "#a77bff" : "rgba(255,255,255,.14)";
      ctx.stroke();
      ctx.fillStyle = won ? "#ffffff" : "rgba(215,219,234,.62)";
      ctx.font = `bold ${big ? 34 : 28}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(ellipsize(ctx, track.title, half - 36), left + half / 2, y + h / 2);
    }
    ctx.fillStyle = "rgba(215,219,234,.7)";
    ctx.font = `bold ${big ? 30 : 24}px ${FONT}`;
    ctx.fillText("VS", W / 2, y + h / 2);
    return y + h;
  }

  async function draw({ champion, finalsHistory = {}, mode, label }) {
    await logoReady;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    drawBackground(ctx);
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";

    // Logo
    if (logo.naturalWidth) {
      const lw = 520, lh = lw * logo.naturalHeight / logo.naturalWidth;
      ctx.drawImage(logo, (W - lw) / 2, 110, lw, lh);
    } else {
      ctx.fillStyle = "#fff"; ctx.font = `bold 84px ${FONT}`; ctx.fillText("SoundClash", W / 2, 200);
    }

    // Kicker
    ctx.fillStyle = "#c4b5fd";
    ctx.font = `bold 34px ${FONT}`;
    const kicker = `MINHA COPA · ${label || MODE_LABEL[mode] || "SOUNDCLASH"}`;
    ctx.fillText(ellipsize(ctx, kicker, W - 160), W / 2, 330);

    // Trophy + champion
    drawTrophy(ctx, W / 2, 520, 150);
    ctx.fillStyle = "#f5c451";
    ctx.font = `bold 40px ${FONT}`;
    ctx.fillText("C A M P E Ã O", W / 2, 760);

    const title = fitLines(ctx, champion.title, W - 160, 104, 56, 3);
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold ${title.size}px ${FONT}`;
    let y = 760 + title.size + 30;
    for (const line of title.lines) { ctx.fillText(line, W / 2, y); y += title.size * 1.08; }
    const artist = fitLines(ctx, champion.artist, W - 180, 46, 34, 2, "normal");
    ctx.fillStyle = "#d7dbea";
    ctx.font = `${artist.size}px ${FONT}`;
    y += 18;
    for (const line of artist.lines) { ctx.fillText(line, W / 2, y); y += artist.size * 1.25; }
    y += 50;

    // Final and semifinals
    const final = finalsHistory.final || [];
    const semi = finalsHistory.semi || [];
    const room = need => y + need + 40 + 240 + 40 <= H; // keep space for the call-to-action box
    if (final.length === 2 && room(26 + 120 + 64)) {
      ctx.fillStyle = "#a5b4fc"; ctx.font = `bold 30px ${FONT}`;
      ctx.fillText("FINAL", W / 2, y); y += 26;
      y = drawMatch(ctx, y, final[0], final[1], champion, true) + 64;
    }
    if (semi.length === 4 && room(24 + 92 * 2 + 44)) {
      const winners = finalsHistory.semiWinners || [];
      const won = (a, b) => winners.find(w => (w.title === a.title && w.artist === a.artist) || (w.title === b.title && w.artist === b.artist));
      ctx.fillStyle = "#a5b4fc"; ctx.font = `bold 28px ${FONT}`;
      ctx.fillText("SEMIFINAIS", W / 2, y); y += 24;
      y = drawMatch(ctx, y, semi[0], semi[1], won(semi[0], semi[1]), false) + 22;
      y = drawMatch(ctx, y, semi[2], semi[3], won(semi[2], semi[3]), false) + 22;
    }

    // Call to action
    const boxY = Math.max(y + 40, H - 380), boxH = 240;
    roundRect(ctx, 90, boxY, W - 180, boxH, 36);
    const cta = ctx.createLinearGradient(90, boxY, W - 90, boxY + boxH);
    cta.addColorStop(0, "#8a4dff");
    cta.addColorStop(1, "#6d28d9");
    ctx.fillStyle = cta;
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold 58px ${FONT}`;
    ctx.fillText("E o seu campeão?", W / 2, boxY + 100);
    ctx.font = `bold 40px ${FONT}`;
    ctx.fillStyle = "#ede9fe";
    ctx.fillText(`Jogue em ${SITE}`, W / 2, boxY + 170);

    return canvas;
  }

  function toBlob(canvas) {
    return new Promise(resolve => canvas.toBlob(blob => resolve(blob), "image/png"));
  }

  window.SoundClashCard = { draw, toBlob, SITE };
})();
