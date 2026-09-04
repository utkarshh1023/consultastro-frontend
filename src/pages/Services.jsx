import MainLayout from "../layouts/MainLayout";
import ServiceCard from "../components/ServiceCard";
import serviceApi from "../api/serviceApi";
import { useEffect, useState } from "react";

function Services() {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadServices() {
            try {
                setServices(await serviceApi.getAllServices());
            } catch (requestError) {
                console.error("Unable to load services:", requestError);
                setError("Unable to load consultation services.");
            } finally {
                setLoading(false);
            }
        }

        loadServices();
    }, []);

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

                    {loading ? (
                        <p className="mt-14 text-center text-gray-600">
                            Loading consultation services...
                        </p>
                    ) : error ? (
                        <p className="mt-14 text-center text-red-600">
                            {error}
                        </p>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-14">
                            {services.map((service) => (
                                <ServiceCard
                                    key={service.id}
                                    service={service}
                                />
                            ))}
                        </div>
                    )}

                </div>

            </section>

        </MainLayout>
    );
}

export default Services;