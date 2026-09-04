import MainLayout from "../layouts/MainLayout";

const grahas = [
  { name: "Surya", english: "Sun", icon: "☀", theme: "Confidence, vitality, leadership" },
  { name: "Chandra", english: "Moon", icon: "☾", theme: "Mind, emotions, intuition" },
  { name: "Mangal", english: "Mars", icon: "♂", theme: "Courage, energy, determination" },
  { name: "Budh", english: "Mercury", icon: "☿", theme: "Intelligence, communication" },
  { name: "Guru", english: "Jupiter", icon: "♃", theme: "Wisdom, knowledge, expansion" },
  { name: "Shukra", english: "Venus", icon: "♀", theme: "Love, beauty, relationships" },
  { name: "Shani", english: "Saturn", icon: "♄", theme: "Discipline, maturity, karma" },
  { name: "Rahu", english: "North Node", icon: "☊", theme: "Ambition, desire, transformation" },
  { name: "Ketu", english: "South Node", icon: "☋", theme: "Detachment, spirituality, insight" },
];

function PlanetsPage() {
  return (
    <MainLayout>
      <section className="bg-[#f7f2e7] py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-10 text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#b8860b]">
              The Grahas
            </p>
            <h1 className="mt-4 font-serif text-4xl font-semibold text-[#1a1714] md:text-6xl">
              Planetary energies in Vedic astrology
            </h1>
            <p className="mx-auto mt-5 max-w-3xl text-base leading-7 text-[#5d564d]">
              Grahas influence thought, action, ambition and the emotional tone of life. Understanding their placement helps reveal personal patterns and timing.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {grahas.map((planet) => (
              <article
                key={planet.name}
                className="group rounded-[24px] border border-[#e8dcc2] bg-white p-6 shadow-[0_20px_50px_rgba(76,53,11,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#d2ac58] hover:shadow-[0_24px_55px_rgba(76,53,11,0.1)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#fff3cc] to-[#f0d28d] text-3xl text-[#9c6815] shadow-inner">
                    {planet.icon}
                  </div>
                  <span className="rounded-full border border-[#ead9a3] bg-[#fffaf0] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8d6722]">
                    {planet.english}
                  </span>
                </div>

                <h2 className="mt-5 font-serif text-2xl font-semibold text-[#1e1b18]">{planet.name}</h2>
                <p className="mt-2 text-sm leading-6 text-[#5d564d]">{planet.theme}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}

export default PlanetsPage;
