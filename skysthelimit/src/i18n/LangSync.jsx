import { useEffect, useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LANGS, DEFAULT_LANG, langFromPath, stripLang, withLang } from "./index.js";
import { pageSeo, SITE } from "../seo/pages.js";

function setMeta(selector, attr, value) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

function setNamedMeta(name, content) {
  let el = document.head.querySelector(`meta[name="${name}"]`);
  if (!content) return el?.remove();
  if (!el) {
    el = document.createElement("meta");
    el.name = name;
    document.head.appendChild(el);
  }
  el.content = content;
}

function setJsonLd(data) {
  let el = document.head.querySelector('script[type="application/ld+json"]');
  if (!data.length) return el?.remove();
  if (!el) {
    el = document.createElement("script");
    el.type = "application/ld+json";
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": data });
}

function setLink(rel, href, hreflang) {
  const sel = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector(sel);
  if (!el) {
    el = document.createElement("link");
    el.rel = rel;
    if (hreflang) el.hreflang = hreflang;
    document.head.appendChild(el);
  }
  el.href = href;
}

/**
 * The URL decides the language ("/en/..." = English). This keeps i18next, <html lang>,
 * the page title/description and the canonical + hreflang links in sync with it.
 * No automatic redirects, so shared links always open in the language they were shared in.
 */
export default function LangSync() {
  const { pathname } = useLocation();
  const { i18n } = useTranslation();
  const lang = langFromPath(pathname);

  useLayoutEffect(() => {
    if (i18n.language !== lang) i18n.changeLanguage(lang);
  }, [lang, i18n]);

  useEffect(() => {
    // always point search engines at the main www address
    const origin = SITE;
    const clean = stripLang(pathname);
    const page = pageSeo(pathname);
    document.documentElement.lang = lang;
    document.title = page.title;
    setMeta('meta[name="description"]', "content", page.description);
    setMeta('meta[property="og:title"]', "content", page.title);
    setMeta('meta[property="og:description"]', "content", page.description);
    setMeta('meta[property="og:image"]', "content", page.image);
    setMeta('meta[property="og:locale"]', "content", lang === "en" ? "en_US" : "mk_MK");
    setMeta('meta[property="og:url"]', "content", origin + withLang(clean, lang));
    setNamedMeta("robots", page.noindex || !page.found ? "noindex, follow" : null);
    setJsonLd(page.jsonLd);
    setLink("canonical", origin + withLang(clean, lang));
    LANGS.forEach((l) => setLink("alternate", origin + withLang(clean, l), l));
    setLink("alternate", origin + withLang(clean, DEFAULT_LANG), "x-default");
  }, [lang, pathname]);

  return null;
}
