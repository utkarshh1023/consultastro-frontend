import React from "react";
import { Link } from "react-router-dom";


const planets = [
    {
        name: "Surya",
        english: "Sun",
        icon: "☀",
        text: "Confidence, vitality, leadership",
    },
    {
        name: "Chandra",
        english: "Moon",
        icon: "☾",
        text: "Mind, emotions, intuition",
    },
    {
        name: "Mangal",
        english: "Mars",
        icon: "♂",
        text: "Courage, energy, determination",
    },
    {
        name: "Budh",
        english: "Mercury",
        icon: "☿",
        text: "Intelligence, communication",
    },
    {
        name: "Guru",
        english: "Jupiter",
        icon: "♃",
        text: "Wisdom, knowledge, expansion",
    },
    {
        name: "Shukra",
        english: "Venus",
        icon: "♀",
        text: "Love, beauty, relationships",
    },
];


function PlanetsSection() {
    return (
        <section
            className="
                bg-[#FCFAF5]
                py-16
                md:py-20
            "
        >

            <div className="mx-auto max-w-6xl px-6">

                {/* =============================================
                    HEADER
                ============================================= */}

                <div
                    className="
                        flex
                        flex-col
                        gap-4
                        sm:flex-row
                        sm:items-end
                        sm:justify-between
                    "
                >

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
                            The Planets
                        </p>


                        <h2
                            className="
                                mt-2
                                font-serif
                                text-3xl
                                font-semibold
                                text-[#1D1B18]
                                md:text-4xl
                            "
                        >
                            The Grahas & Their Significance
                        </h2>

                    </div>


                    <Link
                        to="/planets"
                        className="
                            inline-flex
                            w-fit
                            items-center
                            gap-2
                            rounded-full
                            border
                            border-[#DCC99F]
                            px-5
                            py-2.5
                            text-[11px]
                            font-semibold
                            text-[#805D1D]
                            transition-all
                            duration-300
                            hover:bg-[#FFF8E8]
                        "
                    >
                        Explore All Planets
                        <span>→</span>
                    </Link>

                </div>


                {/* =============================================
                    PLANET CARDS
                ============================================= */}

                <div
                    className="
                        mt-8
                        grid
                        grid-cols-2
                        gap-3
                        sm:grid-cols-3
                        lg:grid-cols-6
                    "
                >

                    {planets.map((planet) => (
                        <PlanetCard
                            key={planet.name}
                            planet={planet}
                        />
                    ))}

                </div>

            </div>

        </section>
    );
}


/* ============================================================
   PLANET CARD
============================================================ */

function PlanetCard({ planet }) {
    return (
        <div
            className="
                group
                min-h-[190px]
                rounded-[17px]
                border
                border-[#E9E0CF]
                bg-white
                px-4
                py-5
                text-center
                shadow-[0_6px_25px_rgba(60,45,20,0.035)]
                transition-all
                duration-300
                hover:-translate-y-1.5
                hover:border-[#D5B76B]
                hover:shadow-[0_15px_35px_rgba(70,50,20,0.08)]
            "
        >

            {/* Planet circle */}

            <div
                className="
                    mx-auto
                    flex
                    h-12
                    w-12
                    items-center
                    justify-center
                    rounded-full
                    bg-gradient-to-br
                    from-[#FFF7DD]
                    to-[#F1E0B4]
                    text-2xl
                    text-[#B98213]
                    shadow-inner
                    transition-transform
                    duration-300
                    group-hover:scale-110
                "
            >
                {planet.icon}
            </div>


            <h3
                className="
                    mt-3
                    font-serif
                    text-base
                    font-semibold
                    text-[#25221E]
                "
            >
                {planet.name}
            </h3>


            <p
                className="
                    mt-0.5
                    text-[10px]
                    text-[#B8860B]
                "
            >
                {planet.english}
            </p>


            <p
                className="
                    mx-auto
                    mt-3
                    max-w-[120px]
                    text-[10px]
                    leading-5
                    text-[#777067]
                "
            >
                {planet.text}
            </p>


            <Link
                to="/planets"
                className="
                    mt-3
                    inline-flex
                    items-center
                    gap-1
                    text-[10px]
                    font-semibold
                    text-[#9A6C17]
                    opacity-80
                    transition-opacity
                    group-hover:opacity-100
                "
            >
                Learn More
                <span>→</span>
            </Link>

        </div>
    );
}


export default PlanetsSection;