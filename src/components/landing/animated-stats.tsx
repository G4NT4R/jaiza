import type { Locale } from "@/lib/i18n/config";
import type { LandingMessages } from "@/lib/i18n/messages/fr/landing";
import { CountUp } from "./count-up";

/** Animated key figures band on the landing page. */
export function AnimatedStats({
  locale,
  copy,
}: {
  locale: Locale;
  copy: LandingMessages["stats"];
}) {
  return (
    <section id="chiffres" aria-labelledby="stats-title" className="relative scroll-mt-28 overflow-hidden bg-mint py-14 text-white sm:py-16">
      <div className="bg-zellige pointer-events-none absolute inset-0 opacity-50" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-5">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow text-saffron">{copy.eyebrow}</p>
          <h2
            id="stats-title"
            className="mt-2 font-display text-3xl leading-tight font-semibold tracking-[-0.015em] sm:text-4xl"
          >
            {copy.title}
          </h2>
        </div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {copy.items.map((item) => (
            <li
              key={item.id}
              className="rounded-2xl border border-white/15 bg-white/8 px-5 py-6 text-center backdrop-blur-[2px]"
            >
              <CountUp
                value={item.value}
                locale={locale}
                testId={`stat-${item.id}`}
                className="block font-display text-5xl leading-none font-semibold text-saffron"
              />
              <p className="mt-3 text-sm leading-5 font-semibold">{item.label}</p>
              <p className="mt-1.5 text-[13px] leading-5 text-white/75">{item.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
