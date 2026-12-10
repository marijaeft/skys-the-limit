import Reveal from "./Reveal.jsx";
import ProductCard from "./ProductCard.jsx";
import { holidayCards } from "../data/cards-data.js";
import { isHoliday } from "../data/holiday.js";
import { Link, useLang } from "../i18n/routing.jsx";
import { FiArrowRight } from "react-icons/fi";

export default function HolidayCards() {
  const { t } = useLang();
  if (!isHoliday()) return null;

  return (
    <section className="pt-4 pb-20 px-4">
      <Reveal className="text-center mb-12">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-700">{t("holiday.cardsEyebrow")}</p>
        <h2 className="font-serif text-4xl sm:text-5xl text-stone-900 mt-3">{t("holiday.cardsTitle")}</h2>
        <p className="text-stone-600 mt-3 max-w-xl mx-auto">{t("holiday.cardsText")}</p>
      </Reveal>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 w-full max-w-6xl mx-auto">
        {holidayCards.map((c, i) => (
          <ProductCard key={c.id} product={c} to={`/card/${c.id}`} delay={(i % 4) * 90} compact />
        ))}
      </div>
      <div className="text-center mt-10">
        <Link
          to="/cards"
          className="group inline-flex items-center gap-2 rounded-full px-6 py-3 text-base font-semibold text-navy-950 ring-1 ring-navy-950/25 hover:bg-white/50 transition"
        >
          {t("holiday.allCards")}
          <FiArrowRight className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
