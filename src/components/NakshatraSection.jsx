import React, { useState } from "react";
import { Link } from "react-router-dom";

const nakshatras = [
    { name: "Ashwini", number: "01", theme: "Speed, healing & beginnings" },
    { name: "Bharani", number: "02", theme: "Transformation & responsibility" },
    { name: "Krittika", number: "03", theme: "Purification & determination" },
    { name: "Rohini", number: "04", theme: "Growth, beauty & creativity" },
    { name: "Mrigashira", number: "05", theme: "Curiosity & exploration" },
    { name: "Ardra", number: "06", theme: "Transformation & intensity" },
    { name: "Punarvasu", number: "07", theme: "Renewal & optimism" },
    { name: "Pushya", number: "08", theme: "Nourishment & wisdom" },
    { name: "Ashlesha", number: "09", theme: "Intuition & depth" },
    { name: "Magha", number: "10", theme: "Legacy & lineage" },
    { name: "Purva Phalguni", number: "11", theme: "Pleasure & creativity" },
    { name: "Uttara Phalguni", number: "12", theme: "Patience & partnership" },
    { name: "Hasta", number: "13", theme: "Skill & craftsmanship" },
    { name: "Chitra", number: "14", theme: "Artistry & aesthetics" },
    { name: "Swati", number: "15", theme: "Freedom & adaptability" },
    { name: "Vishakha", number: "16", theme: "Purpose & ambition" },
    { name: "Anuradha", number: "17", theme: "Devotion & harmony" },
    { name: "Jyeshtha", number: "18", theme: "Strength & leadership" },
    { name: "Mula", number: "19", theme: "Roots & deep transformation" },
    { name: "Purva Ashadha", number: "20", theme: "Success & determination" },
    { name: "Uttara Ashadha", number: "21", theme: "Integrity & support" },
    { name: "Shravana", number: "22", theme: "Listening & learning" },
    { name: "Dhanishta", number: "23", theme: "Wealth & rhythm" },
    { name: "Shatabhisha", number: "24", theme: "Healing & mystery" },
    { name: "Purva Bhadrapada", number: "25", theme: "Spirituality & intensity" },
    { name: "Uttara Bhadrapada", number: "26", theme: "Wisdom & compassion" },
    { name: "Revati", number: "27", theme: "Completion & abundance" },
];

function NakshatraSection() {
    const [expanded, setExpanded] = useState(false);
    const visibleNakshatras = expanded ? nakshatras : nakshatras.slice(0, 9);

    return (
        <section className="bg-white px-0 py-8 md:py-10">

            <div className="mx-auto max-w-6xl px-6">

                <div
                    className="
                        relative
                        overflow-hidden
                        rounded-[22px]
                        border
                        border-[#E9DFC9]
                        bg-[#FCF8EE]
                        px-6
                        py-8
                        md:px-10
                        md:py-10
                    "
                >

                    {/* Decorative mandala */}

                    <div
                        className="
                            pointer-events-none
                            absolute
                            -left-24
                            top-1/2
                            h-64
                            w-64
                            -translate-y-1/2
                            rounded-full
                            border
                            border-[#D8BD78]/40
                        "
                    />

                    <div
                        className="
                            pointer-events-none
                            absolute
                            -left-12
                            top-1/2
                            h-40
                            w-40
                            -translate-y-1/2
                            rounded-full
                            border
                            border-[#D8BD78]/30
                        "
                    />

                    <div
                        className="
                            pointer-events-none
                            absolute
                            right-10
                            top-8
                            h-20
                            w-20
                            rounded-full
                            bg-[#E6D09A]/15
                            blur-2xl
                        "
                    />


                    {/* Content */}

                    <div
                        className="
                            relative
                            grid
                            items-center
                            gap-8
                            md:grid-cols-[0.55fr_1.45fr]
                        "
                    >

                        {/* LEFT decorative area */}

                        <div
                            className="
                                hidden
                                min-h-[150px]
                                items-center
                                justify-center
                                md:flex
                            "
                        >

                            <div
                                className="
                                    relative
                                    flex
                                    h-32
                                    w-32
                                    items-center
                                    justify-center
                                    rounded-full
                                    border
                                    border-[#D5B76A]
                                "
                            >

                                <div
                                    className="
                                        absolute
                                        h-24
                                        w-24
                                        rounded-full
                                        border
                                        border-[#D5B76A]/60
                                    "
                                />

                                <div
                                    className="
                                        absolute
                                        h-16
                                        w-16
                                        rounded-full
                                        border
                                        border-[#D5B76A]/40
                                    "
                                />

                                <span
                                    className="
                                        font-serif
                                        text-3xl
                                        text-[#C28A19]
                                    "
                                >
                                    ✦
                                </span>

                            </div>

                        </div>


                        {/* RIGHT CONTENT */}

                        <div>

                            <p
                                className="
                                    text-[10px]
                                    font-bold
                                    uppercase
                                    tracking-[0.25em]
                                    text-[#B8860B]
                                "
                            >
                                Nakshatras
                            </p>


                            <h2
                                className="
                                    mt-2
                                    font-serif
                                    text-3xl
                                    font-semibold
                                    leading-tight
                                    text-[#211F1B]
                                    md:text-4xl
                                "
                            >
                                27 Nakshatras:
                                <span className="text-[#C18A19]">
                                    {" "}The Lunar Mansions
                                </span>
                            </h2>


                            <p
                                className="
                                    mt-3
                                    max-w-2xl
                                    text-sm
                                    leading-6
                                    text-[#756E63]
                                "
                            >
                                Nakshatras are the 27 divisions of the
                                zodiac traditionally used in Vedic
                                astrology. Each Nakshatra has its own
                                deity, symbolism and unique qualities.
                            </p>


                           <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
                               {visibleNakshatras.map((nakshatra) => (
                                   <div
                                       key={nakshatra.number}
                                       className="rounded-[16px] border border-[#E7D8B5] bg-white/80 p-3 shadow-[0_10px_25px_rgba(96,73,12,0.04)]"
                                   >
                                       <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-[#9A6D21]">
                                           <span>{nakshatra.number}</span>
                                           <span>✦</span>
                                       </div>
                                       <h3 className="mt-3 font-serif text-base font-semibold text-[#231F1A]">
                                           {nakshatra.name}
                                       </h3>
                                       <p className="mt-1 text-xs leading-5 text-[#67615C]">
                                           {nakshatra.theme}
                                       </p>
                                   </div>
                               ))}
                           </div>

                           <div className="mt-6 flex flex-wrap gap-3">
                               <button
                                   type="button"
                                   onClick={() => setExpanded((prev) => !prev)}
                                   className="inline-flex items-center gap-3 rounded-lg border border-[#D8BE80] bg-white px-5 py-2.5 text-xs font-semibold text-[#785719] transition-all duration-300 hover:-translate-y-1 hover:bg-[#FFF9E9]"
                               >
                                   {expanded ? "Show less" : "Show more"}
                                   <span>{expanded ? "↑" : "↓"}</span>
                               </button>

                               <Link
                                   to="/nakshatras"
                                   className="inline-flex items-center gap-3 rounded-lg border border-[#D8BE80] bg-[#FFF8E8] px-5 py-2.5 text-xs font-semibold text-[#785719] transition-all duration-300 hover:-translate-y-1 hover:bg-[#FFF3D5]"
                               >
                                   Explore All 27 Nakshatras
                                   <span>→</span>
                               </Link>
                           </div>

                       </div>

                   </div>

               </div>

           </div>

       </section>
   );
}


export default NakshatraSection;