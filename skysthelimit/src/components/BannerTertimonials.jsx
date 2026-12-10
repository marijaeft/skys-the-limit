import MainBanner from "./MainBanner";
import Snowfall from "./Snowfall.jsx";
import RichText from "../i18n/RichText.jsx";
import { Link, useLang } from "../i18n/routing.jsx";
import { FiArrowRight, FiGift, FiTruck } from "react-icons/fi";
import { ORDER_BY, isHoliday, beforeOrderBy } from "../data/holiday.js";
import { FREE_SHIPPING_FROM } from "../data/delivery.js";

export default function BannerTestimonials() {
    const { t, money, lang } = useLang();
    const holiday = isHoliday();
    const orderBy = lang === "en"
        ? ORDER_BY.toLocaleDateString("en-GB", { day: "numeric", month: "long" })
        : `${ORDER_BY.getDate()}.${ORDER_BY.getMonth() + 1}`; // 24.12
    return (
        <div className="banner-testimonials relative overflow-hidden bg-[#cdd0d6]">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.55),transparent_65%)]"
            />

            <div className="absolute inset-0 z-50 pointer-events-none">
                <Snowfall />
            </div>

            <div className="relative z-40 px-4 pt-28 sm:pt-32 text-center">
                <p className="inline-flex items-center gap-2 rounded-full bg-white/60 ring-1 ring-white px-4 py-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.3em] text-navy-900">
                    <FiGift /> {t(holiday ? "holiday.eyebrow" : "hero.eyebrow")}
                </p>
                <h1 className="font-serif text-4xl sm:text-6xl text-navy-950 mt-5">{t("hero.title")}</h1>
                <p className="max-w-xl mx-auto mt-4 text-stone-700 text-base sm:text-lg">
                    <RichText k="hero.text" values={{ amount: money(FREE_SHIPPING_FROM) }} b="font-semibold text-navy-950" />
                </p>

                {beforeOrderBy() && (
                    <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-sm font-semibold text-rose-700 shadow-sm">
                        <FiTruck /> {t("holiday.orderBy", { date: orderBy })}
                    </p>
                )}

                <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link
                        to="/gifts"
                        className="group relative overflow-hidden inline-flex items-center gap-2 rounded-full bg-navy-950 hover:bg-navy-900 px-7 py-3.5 text-base sm:text-lg font-semibold text-white shadow-lg shadow-navy-950/20 transition active:scale-[0.97]"
                    >
                        <span className="shine-loop" aria-hidden="true" />
                        {t("hero.combo")}
                        <FiArrowRight className="transition-transform group-hover:translate-x-1" />
                    </Link>
                    <Link
                        to="/products"
                        className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-base font-semibold text-navy-950 ring-1 ring-navy-950/25 hover:bg-white/50 transition"
                    >
                        {t("hero.browse")}
                    </Link>
                </div>
            </div>

            <div className="relative -mt-16 sm:mt-0 lg:-mt-16 pb-6 sm:pb-10">
                <MainBanner />
            </div>
        </div>
    );
}
