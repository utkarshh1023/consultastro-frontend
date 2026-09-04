import { Link } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import { articles } from "../data/articles";

function ArticlesPage() {
  return (
    <MainLayout>
      <section className="relative overflow-hidden bg-[#0a1020] py-16 md:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(241,194,96,0.16),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(103,80,255,0.14),_transparent_38%)]" />
        <div className="relative mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#d7a83d]">
              Astrology Insights
            </p>
            <h1 className="mt-5 font-serif text-4xl font-semibold text-white md:text-6xl">
              Planetary combinations in Jyotish
            </h1>
            <p className="mx-auto mt-5 max-w-3xl text-base leading-7 text-slate-300">
              Explore how the Grahas work together in the birth chart to shape personality, timing, relationships and life direction. These articles look at the deeper patterns behind everyday choices and long-term growth.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm text-slate-200">
              <span className="rounded-full border border-[#e8c564]/25 bg-white/5 px-4 py-2">
                8 guided articles
              </span>
              <span className="rounded-full border border-[#e8c564]/25 bg-white/5 px-4 py-2">
                Jyotish interpretation
              </span>
              <Link
                to="/"
                className="rounded-full bg-gradient-to-r from-[#f2c76d] to-[#f7e4a9] px-4 py-2 font-semibold text-[#120d09] transition-transform duration-300 hover:-translate-y-0.5"
              >
                Back to home
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#f7f3ec] py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-7">
            {articles.map((article, index) => (
              <article
                key={article.id}
                style={{ animationDelay: `${index * 120}ms` }}
                className="astro-article group rounded-[28px] border border-[#ebddbd] bg-white p-6 shadow-[0_18px_50px_rgba(72,54,11,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#d7b86d] hover:shadow-[0_24px_60px_rgba(72,54,11,0.08)] md:p-8"
              >
                <div className="flex flex-col gap-4 border-b border-[#f0e5d0] pb-5 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#f9ebbe] to-[#e7bb5d] text-lg text-[#8d6215] shadow-inner">
                      ✦
                    </span>
                    <span className="rounded-full border border-[#ead9a3] bg-[#fffaf0] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8d6722]">
                      {article.badge}
                    </span>
                  </div>
                  <span className="text-xs font-medium uppercase tracking-[0.18em] text-[#7a6858]">
                    {article.readTime}
                  </span>
                </div>

                <div className="mt-6">
                  <h2 className="font-serif text-2xl font-semibold leading-tight text-[#1a1714] md:text-4xl">
                    {article.title}
                  </h2>
                  <p className="mt-4 max-w-3xl text-base leading-7 text-[#564f46]">
                    {article.excerpt}
                  </p>
                </div>

                <div className="mt-6 space-y-4 text-[15px] leading-8 text-[#4d4741]">
                  {article.body.map((paragraph) => (
                    <p key={`${article.id}-${paragraph.slice(0, 20)}`}>{paragraph}</p>
                  ))}
                </div>

                <div className="mt-7 rounded-[20px] border border-[#f3e3b7] bg-[#fffaf0] p-4 md:p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9a6d1b]">
                    Key takeaway
                  </p>
                  <p className="mt-2 text-base leading-7 text-[#4d3f24]">{article.takeaway}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}

export default ArticlesPage;
