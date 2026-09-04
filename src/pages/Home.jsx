import { Link } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import CosmicHero3D from "../components/Cosmichero3d";
import PlanetsSection from "../components/PlanetsSection";
import NakshatraSection from "../components/NakshatraSection";
import { featuredArticles } from "../data/articles";

function Home() {
  return (
    <MainLayout>
      <section className="relative overflow-hidden bg-[#070b14]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(245,196,93,0.18),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(129,140,248,0.16),_transparent_35%)]" />
        <div className="absolute -left-24 top-16 h-72 w-72 rounded-full bg-[#d7a93d]/20 blur-[120px]" />
        <div className="absolute -right-20 top-0 h-80 w-80 rounded-full bg-[#8b5cf6]/20 blur-[140px]" />

        <div className="relative mx-auto max-w-7xl px-6 pb-16 pt-16 md:pb-24 md:pt-20">
          <div className="grid items-center gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-12">
            <div>
              <div className="inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.28em] text-[#f3d27a]">
                <span className="h-px w-9 bg-[#f3d27a]" />
                Welcome to ConsultASTRO
              </div>

              <h1 className="mt-5 max-w-[600px] font-serif text-[48px] font-semibold leading-[1.04] tracking-[-0.03em] text-white sm:text-[55px] md:text-[62px] lg:text-[64px]">
                Understand Your Path.
                <span className="block text-[#f5d98c]">Discover Your</span>
                <span className="block text-[#f5d98c]">Possibilities.</span>
              </h1>

              <p className="mt-6 max-w-[530px] text-[15px] leading-7 text-slate-300 md:text-base">
                Explore personalised Jyotish guidance for career, relationships, business, education and the important decisions in your life.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-[#f2c76d] to-[#f8e4a2] px-6 py-3.5 text-sm font-semibold text-[#120d09] shadow-[0_16px_35px_rgba(242,199,109,0.25)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(242,199,109,0.32)]"
                >
                  Go to Consultation Services
                  <span className="text-lg text-[#24190d]">→</span>
                </Link>

                <a
                  href="#jyotish"
                  className="inline-flex items-center gap-3 rounded-xl border border-[#f3d27a]/40 bg-white/5 px-6 py-3.5 text-sm font-semibold text-[#f8e6b4] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:bg-white/10"
                >
                  Explore Jyotish
                  <span className="text-[#f3d27a]">✦</span>
                </a>
              </div>

              <div className="mt-7 flex flex-wrap gap-2.5">
                {pillItems.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[11px] text-slate-200 shadow-[0_8px_18px_rgba(15,23,42,0.18)] backdrop-blur-sm"
                  >
                    <span className="mr-2 text-[#f3d27a]">{item.icon}</span>
                    {item.label}
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-4 rounded-[38px] bg-gradient-to-r from-[#f8d57d]/25 via-[#9f7aea]/15 to-[#5eead4]/15 blur-2xl" />

              <div className="relative rounded-[32px] border border-white/10 bg-[#0d1529]/80 p-2 shadow-[0_25px_70px_rgba(0,0,0,0.38)]">
                <div className="overflow-hidden rounded-[26px] bg-[radial-gradient(circle_at_top,_#1d2540,_#090d17_62%)]">
                  <CosmicHero3D />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 bg-[#0a0f1a] py-3">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid overflow-hidden rounded-[24px] border border-white/10 bg-[#101827]/90 shadow-[0_22px_60px_rgba(4,7,18,0.45)] md:grid-cols-4">
            <Stat value="15+" label="Years of Practice" icon="♛" />
            <Stat value="10K+" label="Consultations" icon="♙" />
            <Stat value="4.9★" label="Client Rating" icon="☆" />
            <Stat value="24/7" label="Online Booking" icon="◫" />
          </div>
        </div>
      </section>

      <section id="jyotish" className="bg-[#f6f2e8] py-20 md:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#b8860b]">
                Understanding Jyotish
              </p>

              <h2 className="mt-4 font-serif text-4xl font-semibold leading-[1.08] text-[#191817] md:text-[46px]">
                A deeper look at
                <span className="block text-[#c38b18]">cosmic wisdom.</span>
              </h2>

              <p className="mt-5 max-w-[470px] text-sm leading-7 text-[#5e584f]">
                Jyotish, traditionally known as Vedic astrology, provides a framework for studying celestial positions and their relationship with different areas of life.
              </p>

              <p className="mt-4 max-w-[470px] text-sm leading-7 text-[#5e584f]">
                A birth chart can be explored through Grahas, Rashis, Bhavas, Nakshatras and Dashas. Each layer adds another perspective to a personalised astrological reading.
              </p>

              <Link
                to="/about"
                className="mt-6 inline-flex items-center gap-3 rounded-lg border border-[#d9c59b] bg-white px-5 py-2.5 text-xs font-semibold text-[#795a20] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#fff9ea]"
              >
                Learn More About Jyotish
                <span>→</span>
              </Link>
            </div>

            <div className="rounded-[28px] border border-[#efe5d0] bg-[linear-gradient(135deg,#fffdf9,#f4ead3)] p-4 shadow-[0_25px_70px_rgba(88,63,11,0.08)]">
              <div className="grid grid-cols-2 gap-3">
                <Concept icon="♧" title="Grahas" subtitle="Planetary forces" />
                <Concept icon="♧" title="Rashis" subtitle="Zodiac signs" />
                <Concept icon="⌂" title="Bhavas" subtitle="Houses of life" />
                <Concept icon="✦" title="Nakshatras" subtitle="Lunar mansions" />
                <Concept icon="◌" title="Dashas" subtitle="Planetary periods" />
                <Concept icon="✧" title="Remedies" subtitle="Guidance & balance" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <PlanetsSection />

      <NakshatraSection />

      <section className="relative overflow-hidden bg-[#f4efe7] py-16 md:py-20">
        <div className="pointer-events-none absolute -left-20 top-14 h-60 w-60 rounded-full bg-[#d8a83d]/20 blur-[120px]" />
        <div className="pointer-events-none absolute -right-16 bottom-10 h-64 w-64 rounded-full bg-[#7c5cf0]/15 blur-[130px]" />

        <div className="relative mx-auto max-w-6xl px-6">
          <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#b8860b]">
                Astrology articles
              </p>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-[#171412] md:text-5xl">
                Planetary combinations
                <span className="block text-[#c38b18]">that shape life paths</span>
              </h2>
            </div>

            <Link
              to="/articles"
              className="inline-flex items-center gap-3 self-start rounded-full bg-[#171b2a] px-5 py-3 text-sm font-semibold text-[#f6e3a1] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#0f1422]"
            >
              Show More
              <span className="text-base">→</span>
            </Link>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {featuredArticles.map((article, index) => (
              <article
                key={article.id}
                className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-[#e9dbc2] bg-white/90 shadow-[0_18px_50px_rgba(75,56,13,0.06)] transition-all duration-500 hover:-translate-y-2 hover:border-[#d2ae58] hover:shadow-[0_28px_65px_rgba(75,56,13,0.12)]"
                style={{ animationDelay: `${index * 120}ms` }}
              >
                <div className="flex items-center justify-between border-b border-[#f0e4c9] bg-gradient-to-r from-[#fffaf1] to-[#f7ecce] px-5 py-4">
                  <span className="rounded-full border border-[#ebd59f] bg-white px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[#7f5d1d]">
                    {article.badge}
                  </span>
                  <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#72665b]">
                    {article.readTime}
                  </span>
                </div>

                <div className="flex h-full flex-col p-6">
                  <h3 className="font-serif text-2xl font-semibold leading-tight text-[#1b1715] md:text-[2rem]">
                    {article.title}
                  </h3>
                  <p className="mt-4 text-[15px] leading-7 text-[#554f4a]">
                    {article.excerpt}
                  </p>

                  <div className="mt-auto pt-6">
                    <div className="flex items-center justify-between border-t border-[#f0e8d9] pt-4 text-sm">
                      <span className="text-[#7b6959]">Read insight</span>
                      <Link
                        to="/articles"
                        className="inline-flex items-center gap-2 font-semibold text-[#9f6b15] transition-all duration-300 group-hover:gap-3"
                      >
                        Explore <span>→</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#0b1325] py-16 md:py-20">
        <div className="pointer-events-none absolute -left-20 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full border border-[#d6a83d]/20" />
        <div className="pointer-events-none absolute -left-4 top-1/2 h-56 w-56 -translate-y-1/2 rounded-full border border-[#d6a83d]/15" />

        <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-8 px-6 text-center md:flex-row md:justify-between md:text-left">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#d8a83d]">
              Personalised Guidance
            </p>

            <h2 className="mt-3 font-serif text-3xl font-semibold text-white md:text-4xl">
              Looking for guidance?
              <span className="block text-[#d8a83d]">Begin with a consultation.</span>
            </h2>

            <p className="mt-3 max-w-[620px] text-sm leading-6 text-[#c8c7c2]">
              Explore our consultation services and choose the guidance that fits your questions, goals and current stage of life.
            </p>
          </div>

          <Link
            to="/services"
            className="flex shrink-0 items-center gap-4 rounded-xl bg-gradient-to-r from-[#d39a26] to-[#e8b94e] px-7 py-4 text-sm font-semibold text-[#15120b] shadow-[0_12px_30px_rgba(211,154,38,0.22)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(211,154,38,0.30)]"
          >
            Go to Consultation Services
            <span className="text-lg">→</span>
          </Link>
        </div>
      </section>
    </MainLayout>
  );
}

const pillItems = [
  { icon: "♙", label: "Personalised Guidance" },
  { icon: "✦", label: "Vedic Jyotish" },
  { icon: "◇", label: "Secure Booking" },
];

function Stat({ value, label, icon }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-6 text-center md:py-7">
      <span className="mb-2 text-xl text-[#f3d27a]">{icon}</span>
      <p className="font-serif text-2xl font-semibold text-white md:text-3xl">{value}</p>
      <p className="mt-1 text-[11px] text-slate-300">{label}</p>
    </div>
  );
}

function Concept({ icon, title, subtitle }) {
  return (
    <div className="flex min-h-[108px] flex-col items-center justify-center rounded-[15px] border border-[#e9dcc1] bg-white/80 text-center transition-all duration-300 hover:-translate-y-1 hover:border-[#d7b45c] hover:shadow-sm">
      <span className="text-xl text-[#d19a25]">{icon}</span>
      <h3 className="mt-2 font-serif text-base font-semibold text-[#29251f]">{title}</h3>
      <p className="mt-1 text-[10px] text-[#81786c]">{subtitle}</p>
    </div>
  );
}

export default Home;