import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import bookingApi from "../api/bookingApi";
import serviceApi from "../api/serviceApi";

function Booking() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [service, setService] = useState(null);
    const [serviceLoading, setServiceLoading] = useState(true);
    const [serviceError, setServiceError] = useState("");

    useEffect(() => {
        async function loadService() {
            try {
                setService(await serviceApi.getServiceById(id));
            } catch (requestError) {
                console.error("Unable to load service:", requestError);
                setServiceError("Unable to load this consultation service.");
            } finally {
                setServiceLoading(false);
            }
        }

        loadService();
    }, [id]);

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm();


    async function onSubmit(data) {

        if (!service || serviceError) {
            alert("Service not found");
            return;
        }

        try {

            setLoading(true);

            const bookingRequest = {

                fullName: data.fullName,
                email: data.email,
                phone: data.phone,
                dateOfBirth: data.dateOfBirth,
                birthTime: data.birthTime,
                birthPlace: data.birthPlace,
                qualification: data.qualification,
                question: data.question,

                // IMPORTANT
                serviceId: service.id

            };

            console.log(
                "Sending booking:",
                bookingRequest
            );

            const response =
                await bookingApi.createBooking(
                    bookingRequest
                );

            console.log(
                "Booking created:",
                response
            );


            /*
             * Backend se booking create hone ke baad
             * bookingId milega.
             *
             * Isi bookingId ko payment page par
             * bhejenge.
             */

            navigate("/payment", {

                state: {

                    bookingId:
                        response.bookingId,

                    serviceName:
                        response.serviceName,

                    servicePrice:
                        response.servicePrice

                }

            });

        } catch (error) {

            console.error(
                "Booking error:",
                error
            );

            console.error(
                "Server response:",
                error.response?.data
            );

            alert(
                error.response?.data?.message ||
                error.response?.data ||
                "Unable to create booking"
            );

        } finally {

            setLoading(false);

        }

    }


    // Service ID galat hai

    if (serviceLoading) {
        return (
            <MainLayout>
                <div className="text-center py-20">
                    <p className="text-gray-600">Loading service...</p>
                </div>
            </MainLayout>
        );
    }

    if (!service || serviceError) {

        return (

            <MainLayout>

                <div className="text-center py-20">

                    <h1 className="text-4xl font-bold">
                        {serviceError || "Service Not Found"}
                    </h1>

                </div>

            </MainLayout>

        );

    }


    return (

        <MainLayout>

            <div className="max-w-5xl mx-auto py-12 px-5">


                {/* ========================= */}
                {/* SERVICE DETAILS */}
                {/* ========================= */}

                <div className="bg-yellow-50 border rounded-xl p-6">

                    <h1 className="text-4xl font-bold text-yellow-600">
                        {service.title}
                    </h1>

                    <p className="mt-4 text-gray-700">
                        {service.description}
                    </p>

                    <div className="flex gap-10 mt-6">

                        <h2 className="text-2xl font-bold">
                            ₹{service.price}
                        </h2>

                        <h2 className="text-xl">
                            {service.duration} Minutes
                        </h2>

                    </div>

                </div>


                {/* ========================= */}
                {/* BOOKING FORM */}
                {/* ========================= */}

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="grid gap-5 mt-10"
                >


                    {/* Full Name */}

                    <div>

                        <input
                            type="text"
                            placeholder="Full Name"
                            className="border p-3 rounded w-full"
                            {...register(
                                "fullName",
                                {
                                    required:
                                        "Full Name is required"
                                }
                            )}
                        />

                        {errors.fullName && (

                            <p className="text-red-500 text-sm mt-1">
                                {errors.fullName.message}
                            </p>

                        )}

                    </div>


                    {/* Email */}

                    <div>

                        <input
                            type="email"
                            placeholder="Email"
                            className="border p-3 rounded w-full"
                            {...register(
                                "email",
                                {
                                    required:
                                        "Email is required"
                                }
                            )}
                        />

                        {errors.email && (

                            <p className="text-red-500 text-sm mt-1">
                                {errors.email.message}
                            </p>

                        )}

                    </div>


                    {/* Phone */}

                    <div>

                        <input
                            type="tel"
                            placeholder="Phone Number"
                            className="border p-3 rounded w-full"
                            {...register(
                                "phone",
                                {
                                    required:
                                        "Phone Number is required"
                                }
                            )}
                        />

                        {errors.phone && (

                            <p className="text-red-500 text-sm mt-1">
                                {errors.phone.message}
                            </p>

                        )}

                    </div>


                    {/* DOB */}

                    <div>

                        <label className="block font-semibold mb-2">
                            Date Of Birth
                        </label>

                        <input
                            type="date"
                            className="border p-3 rounded w-full"
                            {...register(
                                "dateOfBirth",
                                {
                                    required:
                                        "Date Of Birth is required"
                                }
                            )}
                        />

                        {errors.dateOfBirth && (

                            <p className="text-red-500 text-sm mt-1">
                                {errors.dateOfBirth.message}
                            </p>

                        )}

                    </div>


                    {/* Birth Time */}

                    <div>

                        <label className="block font-semibold mb-2">
                            Birth Time
                        </label>

                        <input
                            type="time"
                            className="border p-3 rounded w-full"
                            {...register(
                                "birthTime",
                                {
                                    required:
                                        "Birth Time is required"
                                }
                            )}
                        />

                        {errors.birthTime && (

                            <p className="text-red-500 text-sm mt-1">
                                {errors.birthTime.message}
                            </p>

                        )}

                    </div>


                    {/* Birth Place */}

                    <div>

                        <input
                            type="text"
                            placeholder="Birth Place"
                            className="border p-3 rounded w-full"
                            {...register(
                                "birthPlace",
                                {
                                    required:
                                        "Birth Place is required"
                                }
                            )}
                        />

                        {errors.birthPlace && (

                            <p className="text-red-500 text-sm mt-1">
                                {errors.birthPlace.message}
                            </p>

                        )}

                    </div>


                    {/* Qualification */}

                    <div>

                        <input
                            type="text"
                            placeholder="Qualification"
                            className="border p-3 rounded w-full"
                            {...register(
                                "qualification",
                                {
                                    required:
                                        "Qualification is required"
                                }
                            )}
                        />

                        {errors.qualification && (

                            <p className="text-red-500 text-sm mt-1">
                                {errors.qualification.message}
                            </p>

                        )}

                    </div>


                    {/* Question */}

                    <div>

                        <textarea
                            rows="5"
                            placeholder="Write Your Question"
                            className="border p-3 rounded w-full"
                            {...register(
                                "question",
                                {
                                    required:
                                        "Question is required"
                                }
                            )}
                        />

                        {errors.question && (

                            <p className="text-red-500 text-sm mt-1">
                                {errors.question.message}
                            </p>

                        )}

                    </div>


                    {/* Submit */}

                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-yellow-500 hover:bg-yellow-600 disabled:opacity-50 text-white py-4 rounded-lg text-lg font-semibold"
                    >

                        {loading
                            ? "Creating Booking..."
                            : "Continue To Payment"
                        }

                    </button>

                </form>

            </div>

        </MainLayout>

    );

}

export default Booking;