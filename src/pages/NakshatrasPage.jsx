import MainLayout from "../layouts/MainLayout";

const nakshatras = [
  { number: "01", name: "Ashwini", theme: "Speed, healing & beginnings" },
  { number: "02", name: "Bharani", theme: "Transformation & responsibility" },
  { number: "03", name: "Krittika", theme: "Purification & determination" },
  { number: "04", name: "Rohini", theme: "Growth, beauty & creativity" },
  { number: "05", name: "Mrigashira", theme: "Curiosity & exploration" },
  { number: "06", name: "Ardra", theme: "Transformation & intensity" },
  { number: "07", name: "Punarvasu", theme: "Renewal & optimism" },
  { number: "08", name: "Pushya", theme: "Nourishment & wisdom" },
  { number: "09", name: "Ashlesha", theme: "Intuition & depth" },
  { number: "10", name: "Magha", theme: "Legacy & lineage" },
  { number: "11", name: "Purva Phalguni", theme: "Pleasure & creativity" },
  { number: "12", name: "Uttara Phalguni", theme: "Patience & partnership" },
  { number: "13", name: "Hasta", theme: "Skill & craftsmanship" },
  { number: "14", name: "Chitra", theme: "Artistry & aesthetics" },
  { number: "15", name: "Swati", theme: "Freedom & adaptability" },
  { number: "16", name: "Vishakha", theme: "Purpose & ambition" },
  { number: "17", name: "Anuradha", theme: "Devotion & harmony" },
  { number: "18", name: "Jyeshtha", theme: "Strength & leadership" },
  { number: "19", name: "Mula", theme: "Roots & deep transformation" },
  { number: "20", name: "Purva Ashadha", theme: "Success & determination" },
  { number: "21", name: "Uttara Ashadha", theme: "Integrity & support" },
  { number: "22", name: "Shravana", theme: "Listening & learning" },
  { number: "23", name: "Dhanishta", theme: "Wealth & rhythm" },
  { number: "24", name: "Shatabhisha", theme: "Healing & mystery" },
  { number: "25", name: "Purva Bhadrapada", theme: "Spirituality & intensity" },
  { number: "26", name: "Uttara Bhadrapada", theme: "Wisdom & compassion" },
  { number: "27", name: "Revati", theme: "Completion & abundance" },
];

function NakshatrasPage() {
  return (
    <MainLayout>
      <section className="bg-[#f9f4ea] py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-10 text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#b8860b]">
              Nakshatras
            </p>
            <h1 className="mt-4 font-serif text-4xl font-semibold text-[#1a1714] md:text-6xl">
              The 27 lunar mansions
            </h1>
            <p className="mx-auto mt-5 max-w-3xl text-base leading-7 text-[#5d564d]">
              Nakshatras map the moon's path through the sky and reveal deeper themes in personality, intuition and life experience.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {nakshatras.map((nakshatra) => (
              <article
                key={nakshatra.number}
                className="rounded-[22px] border border-[#e7d7b1] bg-white p-5 shadow-[0_16px_45px_rgba(83,60,10,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#d0aa58]"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#fdf2cc] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8f6a1b]">
                    {nakshatra.number}
                  </span>
                  <span className="text-xl text-[#c58d1a]">✦</span>
                </div>

                <h2 className="mt-4 font-serif text-2xl font-semibold text-[#1d1a17]">{nakshatra.name}</h2>
                <p className="mt-2 text-sm leading-6 text-[#5b554f]">{nakshatra.theme}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}

export default NakshatrasPage;
