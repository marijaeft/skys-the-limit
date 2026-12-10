import { Link, useLang } from "../i18n/routing.jsx";

export default function NotFound() {
  const { t } = useLang();
  return (
    <section className="w-full max-w-xl mx-auto px-4 pt-36 pb-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-700">404</p>
      <h1 className="font-serif text-4xl sm:text-5xl text-stone-900 mt-3">{t("notFound.title")}</h1>
      <p className="text-stone-600 mt-4">{t("notFound.text")}</p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-navy-950 hover:bg-navy-900 px-7 py-3.5 font-semibold text-white transition"
      >
        {t("notFound.home")}
      </Link>
    </section>
  );
}
