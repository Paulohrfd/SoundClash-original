// Generates one HTML page per route (modes and editions) from index.html,
// each with its own title and link preview (WhatsApp/Instagram don't run JS).
// Usage: node build-pages.js   (then commit the generated files)
const fs = require("fs");
const path = require("path");
const E = require("./editions.js");

const SITE = "https://soundclash.site";
const root = __dirname;
const tpl = fs.readFileSync(path.join(root, "index.html"), "utf8");
const esc = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const rewrites = [];
for (const r of E.ALL) {
  const title = `SoundClash — ${r.name}`;
  const desc = `${r.desc} Qual é a melhor? Decida duelo por duelo e descubra o campeão.`;
  const img = `${SITE}/previews/${r.slug}.jpg`;
  let html = tpl
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(desc)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(desc)}$2`)
    .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${img}$2`)
    .replace(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${img}$2`)
    .replace(/(<meta property="og:image:alt" content=")[^"]*(")/, `$1${esc("SoundClash: " + r.name)}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${SITE}/${r.slug}$2`)
    .replace("</head>", `  <link rel="canonical" href="${SITE}/${r.slug}">\n</head>`)
    .replace('href="style.css"', 'href="/style.css"')
    .replace('src="editions.js"', 'src="/editions.js"')
    .replace('src="share-card.js"', 'src="/share-card.js"')
    .replace('src="script.js"', 'src="/script.js"');
  fs.writeFileSync(path.join(root, `${r.slug}.html`), html);
  rewrites.push({ source: `/${r.slug}`, destination: `/${r.slug}.html` });
}
fs.writeFileSync(path.join(root, "vercel.json"), JSON.stringify({ rewrites }, null, 2) + "\n");
console.log("pages:", E.ALL.map(r => r.slug + ".html").join(", "));
