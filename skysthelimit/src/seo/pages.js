// SEO data for every public page: title, description, image, structured data (JSON-LD)
// and a plain-text version of the content. Used in two places:
//  - in the browser (LangSync) to set the right <title>/<meta> on every page
//  - at build time (scripts/prerender.mjs) to write a real HTML file per page,
//    so Google and AI assistants see the content without running JavaScript.
import planners from "../data/planners-data.js";
import gifts from "../data/Combo.js";
import cards from "../data/cards-data.js";
import { sortForDisplay } from "../data/displayOrder.js";
import { DELIVERY_COST, FREE_SHIPPING_FROM } from "../data/delivery.js";
import { BUNDLE_TIERS } from "../data/pricing.js";
import productsEn from "../i18n/products-en.js";
import mk from "../i18n/mk.js";
import en from "../i18n/en.js";
import { withLang, stripLang } from "../i18n/index.js";
import { coverSrcSet } from "../data/responsive.js";

export const SITE = "https://www.skysthelimit.mk";

/** The first cover the home carousel shows (same order as MainBanner). */
export function heroImage() {
  const list = planners.filter((p) => !p.hideInBanner);
  const src = list[list.length - 1]?.bannerImg;
  return src ? { src, srcSet: coverSrcSet(src) } : null;
}
export const BRAND = "Sky’s The Limit";
const DICTS = { mk, en };
const MAX_COMBO = BUNDLE_TIERS[BUNDLE_TIERS.length - 1].pct;

// pages that should never show up in search results
export const NOINDEX = ["/cart", "/order", "/confirmation"];

const toNumber = (price) => parseInt(String(price).replace(/\D/g, ""), 10) || 0;
const abs = (url) => (!url ? `${SITE}/og-image.png` : url.startsWith("http") ? url : SITE + url);
const stripTags = (s) => String(s || "").replace(/<[^>]+>/g, "");

function tr(lang, key, values = {}) {
  const v = key.split(".").reduce((o, k) => (o == null ? o : o[k]), DICTS[lang]);
  if (typeof v !== "string") return key;
  return v.replace(/{{\s*(\w+)\s*}}/g, (_, k) => values[k] ?? "");
}

export const money = (n, lang) =>
  lang === "en" ? `${Number(n).toLocaleString("en-US")} MKD` : `${n} ден`;

const loc = (p, lang) => (lang === "en" && productsEn[p.id] ? { ...p, ...productsEn[p.id] } : p);
export const priceNow = (p) => toNumber(p.sale && p.discountedPrice ? p.discountedPrice : p.price);

const seo = {
  mk: {
    tagline: "планери и дневници",
    products: "Планери и дневници за 2027, свадба, патување, рецепти, бебешка книга и bullet journal – тврди корици, златни детали. Достава низ цела Македонија.",
    cards: "Уникатни честитки со внимателно избран дизајн – за роденден, празници, мајка, нов дом и секој посебен момент. A6 формат со плик.",
    sale: `Планери на попуст и комбо попуст до −${MAX_COMBO}% од Sky’s The Limit.`,
    gifts: `Креирај свое комбо од планери и заштеди до −${MAX_COMBO}%. Совршен подарок за пријатели, семејство или колеги.`,
    about: "Sky’s The Limit е македонски бренд за планери и дневници кој инспирира продуктивност, позитивен начин на размислување и подобро ментално здравје.",
    contact: "Контактирајте ја Sky’s The Limit за прашања, нарачки и корпоративни подароци.",
    delivery: `Достава низ Македонија за 3–5 работни дена. Бесплатна достава над ${FREE_SHIPPING_FROM} ден. Информации за враќање и замена.`,
    plannerLabel: "Планер",
    cardLabel: "Честитка",
    inStock: "На залиха",
    outOfStock: "Распродадено",
    price: "Цена",
    regular: "Редовна цена",
    shop: "Продавница",
    home: "Почетна",
    allPlanners: "Сите планери",
    allCards: "Сите честитки",
    delivery_line: `Достава ${DELIVERY_COST} ден · бесплатна над ${FREE_SHIPPING_FROM} ден · плаќање при подигање`,
  },
  en: {
    tagline: "planners and journals",
    products: "Planners and journals for 2027, weddings, travel, recipes, baby memories and bullet journaling – hard covers, gold details. Delivery across North Macedonia.",
    cards: "Unique greeting cards with thoughtful designs – for birthdays, holidays, mums, new homes and every special moment. A6 with envelope.",
    sale: `Planners on sale and combo discounts up to −${MAX_COMBO}% from Sky’s The Limit.`,
    gifts: `Build your own planner combo and save up to −${MAX_COMBO}%. The perfect gift for friends, family or colleagues.`,
    about: "Sky’s The Limit is a Macedonian brand of planners and journals that inspire productivity, positive thinking and better mental health.",
    contact: "Get in touch with Sky’s The Limit for questions, orders and corporate gifts.",
    delivery: `Delivery across North Macedonia in 3–5 working days. Free delivery over ${FREE_SHIPPING_FROM} MKD. Returns and exchanges.`,
    plannerLabel: "Planner",
    cardLabel: "Greeting card",
    inStock: "In stock",
    outOfStock: "Sold out",
    price: "Price",
    regular: "Regular price",
    shop: "Shop",
    home: "Home",
    allPlanners: "All planners",
    allCards: "All greeting cards",
    delivery_line: `Delivery ${DELIVERY_COST} MKD · free over ${FREE_SHIPPING_FROM} MKD · cash on delivery`,
  },
};

const organization = () => ({
  "@type": "Organization",
  "@id": `${SITE}/#organization`,
  name: BRAND,
  url: SITE,
  logo: `${SITE}/butterfly-logo.png`,
  email: "info@skysthelimit.mk",
  foundingDate: "2022-11",
  founder: { "@type": "Person", name: "Marija Eftimova" },
  areaServed: { "@type": "Country", name: "North Macedonia" },
  sameAs: [
    "https://www.instagram.com/skysthelimit.mk/",
    "https://www.facebook.com/profile.php?id=100089244623048",
  ],
});

function productLd(p, lang, url, isCard) {
  const price = priceNow(p);
  return {
    "@type": "Product",
    "@id": `${url}#product`,
    name: p.title,
    description: stripTags(p.subtitle || (isCard ? seo[lang].cardLabel : "")),
    image: [p.bannerImg, p.cardImage, ...(p.images || [])].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).map(abs),
    sku: `STL-${p.id}`,
    brand: { "@type": "Brand", name: BRAND },
    category: isCard ? seo[lang].cardLabel : seo[lang].plannerLabel,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "MKD",
      price: String(price),
      availability: p.soldOut ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": `${SITE}/#organization` },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: String(price >= FREE_SHIPPING_FROM ? 0 : DELIVERY_COST), currency: "MKD" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "MK" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: 3, maxValue: 5, unitCode: "DAY" },
        },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "MK",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 15,
        returnMethod: "https://schema.org/ReturnByMail",
      },
    },
  };
}

const breadcrumbs = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: url })),
});

const itemList = (list, lang, prefix) => ({
  "@type": "ItemList",
  itemListElement: list.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    url: SITE + withLang(`${prefix}/${p.id}`, lang),
    name: loc(p, lang).title,
  })),
});

/** Every page that should be in Google, without the language prefix. */
export function publicPaths() {
  return [
    "/",
    "/products",
    "/cards",
    "/sale",
    "/gifts",
    "/about-us",
    "/contact",
    "/delivery",
    ...planners.map((p) => `/product/${p.id}`),
    ...gifts.map((p) => `/product/${p.id}`),
    ...cards.map((c) => `/card/${c.id}`),
  ];
}

/**
 * SEO info for a path (with or without "/en").
 * Returns { title, description, image, url, alternates, jsonLd, body, noindex, found }.
 * `body` is a simple list of blocks used for the static HTML version of the page.
 */
export function pageSeo(pathname) {
  const lang = pathname === "/en" || pathname.startsWith("/en/") ? "en" : "mk";
  const path = stripLang(pathname).replace(/\/+$/, "") || "/";
  const s = seo[lang];
  const url = SITE + withLang(path, lang);
  const homeUrl = SITE + withLang("/", lang);
  const t = (k, v) => tr(lang, k, v);
  const out = {
    lang,
    path,
    url,
    alternates: { mk: SITE + withLang(path, "mk"), en: SITE + withLang(path, "en") },
    image: `${SITE}/og-image.png`,
    noindex: NOINDEX.includes(path),
    found: true,
    jsonLd: [],
    body: [],
  };
  const withBrand = (x) => `${x} | ${BRAND}`;
  const plannerList = sortForDisplay(planners);
  const productLinks = (list, prefix) =>
    list.map((p) => {
      const lp = loc(p, lang);
      return { href: withLang(`${prefix}/${p.id}`, lang), text: `${lp.title} – ${money(priceNow(p), lang)}${p.soldOut ? ` (${s.outOfStock})` : ""}` };
    });

  const m = path.match(/^\/(product|card)\/(\d+)$/);
  if (path === "/") {
    out.title = t("meta.title");
    out.description = t("meta.description");
    out.jsonLd = [
      organization(),
      { "@type": "WebSite", "@id": `${SITE}/#website`, name: BRAND, url: SITE, inLanguage: ["mk", "en"], publisher: { "@id": `${SITE}/#organization` } },
    ];
    out.body = [
      { h1: BRAND + " – " + s.tagline },
      { p: t("meta.description") },
      { p: stripTags(t("hero.text", { amount: money(FREE_SHIPPING_FROM, lang) })) },
      { h2: t("home.eyebrow") },
      { p: t("home.text") },
      { h2: t("home.popularTitle") },
      { links: productLinks(plannerList, "/product") },
      { h2: t("shop.cardsTitle") },
      { links: [{ href: withLang("/cards", lang), text: s.allCards }] },
      { p: s.delivery_line },
    ];
  } else if (path === "/products") {
    out.title = withBrand(t("shop.plannersTitle"));
    out.description = s.products;
    out.jsonLd = [itemList(plannerList, lang, "/product"), breadcrumbs([[s.home, homeUrl], [t("nav.planners"), url]])];
    out.body = [{ h1: t("shop.plannersTitle") }, { p: s.products }, { links: productLinks(plannerList, "/product") }, { p: s.delivery_line }];
  } else if (path === "/cards") {
    const list = cards.slice().reverse();
    out.title = withBrand(t("shop.cardsTitle"));
    out.description = s.cards;
    out.jsonLd = [itemList(list, lang, "/card"), breadcrumbs([[s.home, homeUrl], [t("nav.cards"), url]])];
    out.body = [{ h1: t("shop.cardsTitle") }, { p: t("shop.cardsText") }, { links: productLinks(list, "/card") }];
  } else if (path === "/sale") {
    const list = sortForDisplay(planners.filter((p) => p.sale));
    out.title = withBrand(t("shop.saleTitle"));
    out.description = s.sale;
    out.body = [{ h1: t("shop.saleTitle") }, { p: s.sale }, { links: productLinks(list, "/product") }];
  } else if (path === "/gifts") {
    out.title = withBrand(t("combo.title"));
    out.description = s.gifts;
    out.body = [
      { h1: t("combo.title") },
      { p: stripTags(t("combo.intro")) },
      { list: BUNDLE_TIERS.map((b, i) => `−${b.pct}% – ${t(i === BUNDLE_TIERS.length - 1 ? "combo.tierPlus" : b.min === 1 ? "combo.tier_one" : "combo.tier_other", { count: b.min })}`) },
      { links: productLinks(plannerList, "/product") },
    ];
  } else if (path === "/about-us") {
    out.title = withBrand(t("about.title"));
    out.description = s.about;
    out.jsonLd = [organization()];
    out.body = [{ h1: t("about.title") }, ...["p1", "p2", "p3", "p4"].map((k) => ({ p: stripTags(t(`about.${k}`)) }))];
  } else if (path === "/contact") {
    out.title = withBrand(t("contact.title"));
    out.description = s.contact;
    out.jsonLd = [organization()];
    out.body = [{ h1: t("contact.title") }, { p: t("contact.intro") }, { links: [{ href: "mailto:info@skysthelimit.mk", text: "info@skysthelimit.mk" }, { href: "https://www.instagram.com/skysthelimit.mk/", text: "Instagram @skysthelimit.mk" }] }];
  } else if (path === "/delivery") {
    out.title = withBrand(t("delivery.title"));
    out.description = s.delivery;
    const v = { cost: DELIVERY_COST, free: FREE_SHIPPING_FROM };
    out.body = [
      { h1: t("delivery.title") },
      { h2: t("delivery.h1") },
      ...["p1", "p2", "p3", "p4"].map((k) => ({ p: stripTags(t(`delivery.${k}`, v)) })),
      { h2: t("delivery.h2") },
      ...["p5", "p6"].map((k) => ({ p: stripTags(t(`delivery.${k}`, v)) })),
    ];
  } else if (m) {
    const isCard = m[1] === "card";
    const id = Number(m[2]);
    const raw = isCard ? cards.find((c) => c.id === id) : [...planners, ...gifts].find((p) => p.id === id);
    if (!raw) {
      out.found = false;
      out.noindex = true;
      out.title = withBrand(t("product.notFound"));
      out.description = t("meta.description");
      return out;
    }
    const p = loc(raw, lang);
    const price = priceNow(raw);
    const full = toNumber(raw.price);
    const label = isCard ? s.cardLabel : s.plannerLabel;
    out.title = withBrand(p.title);
    out.description = [
      p.subtitle && p.subtitle !== label
        ? stripTags(p.subtitle)
        : `${label} ${lang === "en" ? `“${p.title}”` : `„${p.title}“`} – ${(p.characteristics || []).map((c, i) => (i && /^\p{Lu}\p{Ll}/u.test(c) ? c[0].toLowerCase() + c.slice(1) : c)).join(", ")}.`,
      `${s.price}: ${money(price, lang)}${price < full ? ` (${s.regular.toLowerCase()} ${money(full, lang)})` : ""}.`,
      raw.soldOut ? s.outOfStock + "." : "",
    ].filter(Boolean).join(" ");
    out.image = abs(raw.bannerImg || raw.cardImage || raw.images?.[0]);
    const listName = isCard ? t("nav.cards") : t("nav.planners");
    const listUrl = SITE + withLang(isCard ? "/cards" : "/products", lang);
    out.jsonLd = [productLd(p, lang, url, isCard), breadcrumbs([[s.home, homeUrl], [listName, listUrl], [p.title, url]])];
    out.body = [
      { h1: p.title },
      p.subtitle && p.subtitle !== label ? { p: stripTags(p.subtitle) } : null,
      { p: `${s.price}: ${money(price, lang)}${price < full ? ` · ${s.regular}: ${money(full, lang)}` : ""} · ${raw.soldOut ? s.outOfStock : s.inStock}` },
      { img: out.image, alt: p.title },
      p.characteristics?.length ? { h2: t("product.characteristics") } : null,
      p.characteristics?.length ? { list: p.characteristics } : null,
      p.content?.length ? { h2: t("product.contents") } : null,
      p.content?.length ? { list: p.content } : null,
      { p: s.delivery_line },
      { links: [{ href: withLang(isCard ? "/cards" : "/products", lang), text: isCard ? s.allCards : s.allPlanners }] },
    ].filter(Boolean);
  } else if (NOINDEX.includes(path)) {
    out.title = t("meta.title");
    out.description = t("meta.description");
  } else {
    out.found = false;
    out.noindex = true;
    out.title = withBrand(t("notFound.title"));
    out.description = t("notFound.text");
    out.body = [{ h1: t("notFound.title") }, { p: t("notFound.text") }, { links: [{ href: withLang("/", lang), text: t("notFound.home") }] }];
  }
  return out;
}
