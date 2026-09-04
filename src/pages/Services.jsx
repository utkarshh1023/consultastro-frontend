import MainLayout from "../layouts/MainLayout";
import ServiceCard from "../components/ServiceCard";

import services from "../data/Services";

function Services() {

    return (

        <MainLayout>

            <section className="py-16 bg-gray-50 min-h-screen">

                <div className="max-w-7xl mx-auto px-6">

                    <h1 className="text-5xl font-bold text-center text-yellow-600">
                        Our Consultation Services
                    </h1>

                    <p className="text-center text-gray-600 mt-4">
                        Choose your consultation service and book instantly.
                    </p>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-14">

                        {services.map((service) => (

                            <ServiceCard
                                key={service.id}
                                service={service}
                            />

                        ))}

                    </div>

                </div>

            </section>

        </MainLayout>
    );
}

export default Services;