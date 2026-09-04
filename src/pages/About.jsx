import MainLayout from "../layouts/MainLayout";

const highlights = [
  {
    title: "Vedic foundations",
    text: "Our approach is rooted in classical Jyotish principles, using the chart as a map for understanding patterns, timing and personal growth.",
  },
  {
    title: "Practical guidance",
    text: "We combine astrological insight with realistic, everyday guidance so the advice feels relevant to work, love, health and major life decisions.",
  },
  {
    title: "Personal attention",
    text: "Every consultation is tailored to the individual, with attention to the birth chart, planetary energies and life context.",
  },
];

function About() {
  return (
    <MainLayout>
      <section className="bg-[#f6f2e8] py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-12 text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#b8860b]">
              About ConsultAstro
            </p>
            <h1 className="mt-4 font-serif text-4xl font-semibold text-[#1a1714] md:text-6xl">
              Cosmic insight for real life.
            </h1>
            <p className="mx-auto mt-5 max-w-3xl text-base leading-7 text-[#5d564d]">
              ConsultAstro helps people explore Jyotish with clarity, confidence and compassion. We believe astrology is not just a prediction tool — it is a system for understanding patterns, timing and personal potential.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {highlights.map((item) => (
              <div key={item.title} className="rounded-[24px] border border-[#e7d8b2] bg-white p-7 shadow-[0_25px_60px_rgba(80,58,15,0.08)]">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#fff3d1] text-xl text-[#b67a14]">
                  ✦
                </div>
                <h2 className="font-serif text-2xl font-semibold text-[#1f1d1a]">{item.title}</h2>
                <p className="mt-3 text-sm leading-6 text-[#625d58]">{item.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 rounded-[30px] border border-[#e9dcc1] bg-[#fffdf9] p-8 shadow-[0_25px_60px_rgba(83,64,18,0.08)] md:p-10">
            <div className="grid items-center gap-8 md:grid-cols-[1.2fr_0.8fr]">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#b8860b]">
                  Our philosophy
                </p>
                <h2 className="mt-3 font-serif text-3xl font-semibold text-[#1a1714] md:text-4xl">
                  Astrology as guidance, not fear.
                </h2>
                <p className="mt-4 text-base leading-7 text-[#5d564d]">
                  We look at planetary placements, house patterns and life timing to give a grounded perspective. The goal is not to predict a fixed destiny, but to help you understand your energy, timing and next best step with more awareness.
                </p>
              </div>

              <div className="rounded-[24px] border border-[#ebdcc0] bg-[#f8f0dc] p-6">
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-[#946d1c]">Focus areas</p>
                <ul className="mt-5 space-y-3 text-sm text-[#463e35]">
                  <li>• Career & purpose</li>
                  <li>• Relationships & compatibility</li>
                  <li>• Health & wellbeing</li>
                  <li>• Education & growth</li>
                  <li>• Timing & decision-making</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}

export default About;
