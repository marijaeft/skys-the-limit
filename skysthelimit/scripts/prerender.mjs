// Runs after `vite build`. Writes a real HTML file for every public page (MK + EN) with its own
// title, description, canonical/hreflang links, structured data (JSON-LD) and the page text,
// so Google and AI assistants can read the shop without running JavaScript.
// Also generates sitemap.xml, llms.txt and 404.html. Visitors still get the normal React app.
import { build } from "vite";
import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const tmp = join(root, "node_modules/.seo-build");

// 1. compile the SEO module (it imports images and data) so Node can run it
await build({
  root,
  logLevel: "warn",
  configFile: join(root, "vite.config.js"),
  build: { ssr: join(root, "src/seo/pages.js"), outDir: tmp, emptyOutDir: true, copyPublicDir: false },
});
const { pageSeo, publicPaths, BRAND, heroImage } = await import(pathToFileURL(join(tmp, "pages.js")).href);

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const withLang = (path, lang) => (lang === "mk" ? path : path === "/" ? "/en" : `/en${path}`);

const hero = heroImage();
const template = await readFile(join(dist, "index.html"), "utf8");

// remove the default SEO tags from the template; each page gets its own
const baseHead = template
  .replace(/<title>[\s\S]*?<\/title>\s*/, "")
  .replace(/<meta name="description"[\s\S]*?\/>\s*/g, "")
  .replace(/<meta property="og:(title|description|url|image|locale)"[\s\S]*?\/>\s*/g, "")
  .replace(/<link rel="canonical"[^>]*>\s*/g, "")
  .replace(/<link rel="alternate" hreflang[^>]*>\s*/g, "")
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, "");

function headFor(page) {
  const tags = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    page.noindex || !page.found ? `<meta name="robots" content="noindex, follow" />` : "",
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${esc(page.url)}" />`,
    `<meta property="og:image" content="${esc(page.image)}" />`,
    `<meta property="og:locale" content="${page.lang === "en" ? "en_US" : "mk_MK"}" />`,
    page.found ? `<link rel="canonical" href="${esc(page.url)}" />` : "",
    page.found ? `<link rel="alternate" hreflang="mk" href="${esc(page.alternates.mk)}" />` : "",
    page.found ? `<link rel="alternate" hreflang="en" href="${esc(page.alternates.en)}" />` : "",
    page.found ? `<link rel="alternate" hreflang="x-default" href="${esc(page.alternates.mk)}" />` : "",
    page.jsonLd.length
      ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": page.jsonLd }).replace(/</g, "\\u003c")}</script>`
      : "",
    page.path === "/" && hero
      ? `<link rel="preload" as="image" href="${esc(hero.src)}"${hero.srcSet ? ` imagesrcset="${esc(hero.srcSet)}" imagesizes="(max-width: 639px) 290px, 370px"` : ""} fetchpriority="high" />`
      : "",
  ].filter(Boolean);
  return "    " + tags.join("\n    ") + "\n";
}

function bodyFor(page) {
  const html = page.body
    .map((b) => {
      if (b.h1) return `<h1>${esc(b.h1)}</h1>`;
      if (b.h2) return `<h2>${esc(b.h2)}</h2>`;
      if (b.p) return `<p>${esc(b.p)}</p>`;
      if (b.img) return `<img src="${esc(b.img)}" alt="${esc(b.alt)}" width="320" height="320" style="max-width:100%;height:auto" />`;
      if (b.list) return `<ul>${b.list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
      if (b.links) return `<ul>${b.links.map((l) => `<li><a href="${esc(l.href)}">${esc(l.text)}</a></li>`).join("")}</ul>`;
      return "";
    })
    .join("");
  const nav = page.lang === "en"
    ? [["/en", "Home"], ["/en/products", "Planners"], ["/en/cards", "Greeting cards"], ["/en/sale", "Sale"], ["/en/gifts", "Combo"], ["/en/about-us", "About us"], ["/en/contact", "Contact"], ["/en/delivery", "Delivery"]]
    : [["/", "Почетна"], ["/products", "Планери"], ["/cards", "Честитки"], ["/sale", "Попусти"], ["/gifts", "Комбо"], ["/about-us", "За нас"], ["/contact", "Контакт"], ["/delivery", "Испорака"]];
  // Shown only until the app loads (or to crawlers without JavaScript).
  return `<div class="seo-static" style="max-width:760px;margin:0 auto;padding:120px 20px 60px;font-family:Manrope,system-ui,sans-serif;color:#1c1917;line-height:1.6">` +
    `<nav>${nav.map(([h, t]) => `<a href="${h}" style="margin-right:12px">${t}</a>`).join("")}</nav>` +
    `<main>${html}</main></div>`;
}

function render(page) {
  return baseHead
    .replace(/<html lang="[^"]*">/, `<html lang="${page.lang}">`)
    // visitors with JavaScript never see the plain text version (crawlers still read it)
    .replace("</head>", headFor(page) + `    <script>document.documentElement.classList.add("js")</script>\n    <style>.js .seo-static{visibility:hidden}</style>\n</head>`)
    .replace('<div id="root"></div>', `<div id="root">${bodyFor(page)}</div>`);
}

async function write(file, content) {
  await mkdir(dirname(join(dist, file)), { recursive: true });
  await writeFile(join(dist, file), content);
}

// 2. one HTML file per page and language
const paths = publicPaths();
let count = 0;
for (const lang of ["mk", "en"]) {
  for (const p of paths) {
    const full = withLang(p, lang);
    const page = pageSeo(full);
    const file = full === "/" ? "index.html" : `${full.slice(1)}.html`;
    await write(file, render(page));
    count++;
  }
}

// 3. 404 page (Vercel serves it with a real 404 status)
await write("404.html", render(pageSeo("/__not-found__")).replace("<title>", "<title>404 – "));

// 4. sitemap.xml with both languages for every page
const today = new Date().toISOString().slice(0, 10);
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
  ...paths.flatMap((p) =>
    ["mk", "en"].map((lang) => {
      const page = pageSeo(withLang(p, lang));
      return [
        "  <url>",
        `    <loc>${esc(page.url)}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        `    <xhtml:link rel="alternate" hreflang="mk" href="${esc(page.alternates.mk)}"/>`,
        `    <xhtml:link rel="alternate" hreflang="en" href="${esc(page.alternates.en)}"/>`,
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(page.alternates.mk)}"/>`,
        /^\/(product|card)\//.test(p) ? `    <image:image><image:loc>${esc(page.image)}</image:loc></image:image>` : "",
        "  </url>",
      ].filter(Boolean).join("\n");
    })
  ),
  "</urlset>",
  "",
].join("\n");
await write("sitemap.xml", sitemap);

// 5. llms.txt – a short, plain guide to the shop for AI assistants
const section = (title, list) =>
  [`## ${title}`, "", ...list.map((p) => {
    const page = pageSeo(p);
    return `- [${page.body[0]?.h1 || page.title}](${page.url}): ${page.description}`;
  }), ""].join("\n");
const llms = [
  `# ${BRAND}`,
  "",
  `> ${pageSeo("/en").description} Macedonian brand (since 2022) selling planners, journals and greeting cards online with delivery across North Macedonia. Site in Macedonian (default) and English (/en).`,
  "",
  "- Delivery: 3–5 working days across North Macedonia, cash on delivery; free delivery on larger orders (see delivery page).",
  "- Combo discount: buying several planners together lowers the price of each (see combo page).",
  "- Contact: info@skysthelimit.mk · Instagram @skysthelimit.mk",
  "",
  section("Main pages", ["/en", "/en/products", "/en/cards", "/en/gifts", "/en/sale", "/en/about-us", "/en/delivery", "/en/contact"]),
  section("Planners and journals", paths.filter((p) => p.startsWith("/product/")).map((p) => withLang(p, "en"))),
  section("Greeting cards", paths.filter((p) => p.startsWith("/card/")).map((p) => withLang(p, "en"))),
  section("Македонски (главни страници)", ["/", "/products", "/cards", "/gifts", "/sale", "/about-us", "/delivery", "/contact"]),
].join("\n");
await write("llms.txt", llms);

await rm(tmp, { recursive: true, force: true });
console.log(`prerender: ${count} pages, 404.html, sitemap.xml (${paths.length * 2} urls), llms.txt`);
