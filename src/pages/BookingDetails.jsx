import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import bookingApi from "../api/bookingApi";

function BookingDetails() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        async function loadBooking() {
            try {
                const data =
                    await bookingApi.getBookingById(id);

                setBooking(data);
            } catch (error) {
                console.error(error);
                alert(
                    error.response?.data?.message ||
                    "Unable to load booking"
                );
            } finally {
                setLoading(false);
            }
        }

        loadBooking();
    }, [id]);

    async function changeStatus(status) {

        try {

            setUpdating(true);

            const updated =
                await bookingApi.updateBookingStatus(
                    id,
                    status
                );

            setBooking(updated);

        } catch (error) {

            console.error(error);

            alert(
                error.response?.data?.message ||
                "Unable to update booking status"
            );

        } finally {

            setUpdating(false);
        }
    }

    if (loading) {

        return (
            <MainLayout>

                <div className="text-center py-20">
                    Loading booking...
                </div>

            </MainLayout>
        );
    }

    if (!booking) {

        return (
            <MainLayout>

                <div className="text-center py-20">

                    <h1 className="text-3xl font-bold">
                        Booking Not Found
                    </h1>

                    <Link
                        to="/admin/dashboard"
                        className="inline-block mt-6 bg-yellow-500 text-white px-5 py-3 rounded-lg"
                    >
                        Back To Dashboard
                    </Link>

                </div>

            </MainLayout>
        );
    }

    return (

        <MainLayout>

            <div className="max-w-5xl mx-auto py-10 px-5">

                <div className="flex justify-between items-center mb-8">

                    <div>

                        <h1 className="text-4xl font-bold text-yellow-600">
                            Booking Details
                        </h1>

                        <p className="text-gray-500 mt-2">
                            Booking #{booking.bookingId}
                        </p>

                    </div>

                    <button
                        onClick={() =>
                            navigate("/admin/dashboard")
                        }
                        className="border px-5 py-3 rounded-lg"
                    >
                        Back
                    </button>

                </div>


                <div className="grid md:grid-cols-2 gap-6">


                    {/* Customer */}

                    <div className="bg-white shadow rounded-xl p-6">

                        <h2 className="text-2xl font-bold mb-5">
                            Customer Information
                        </h2>

                        <div className="space-y-3">

                            <p>
                                <strong>Name:</strong>{" "}
                                {booking.fullName}
                            </p>

                            <p>
                                <strong>Email:</strong>{" "}
                                {booking.email}
                            </p>

                            <p>
                                <strong>Phone:</strong>{" "}
                                {booking.phone}
                            </p>

                            <p>
                                <strong>Birth Place:</strong>{" "}
                                {booking.birthPlace}
                            </p>

                            <p>
                                <strong>Qualification:</strong>{" "}
                                {booking.qualification}
                            </p>

                        </div>

                    </div>


                    {/* Service */}

                    <div className="bg-white shadow rounded-xl p-6">

                        <h2 className="text-2xl font-bold mb-5">
                            Consultation
                        </h2>

                        <div className="space-y-3">

                            <p>
                                <strong>Service:</strong>{" "}
                                {booking.serviceName}
                            </p>

                            <p>
                                <strong>Price:</strong>{" "}
                                ₹{booking.servicePrice}
                            </p>

                            <p>
                                <strong>Payment:</strong>{" "}
                                {booking.paymentStatus}
                            </p>

                            <p>
                                <strong>Booking Status:</strong>{" "}
                                {booking.bookingStatus}
                            </p>

                        </div>

                    </div>


                    {/* Question */}

                    <div className="md:col-span-2 bg-white shadow rounded-xl p-6">

                        <h2 className="text-2xl font-bold mb-4">
                            Customer Question
                        </h2>

                        <p className="text-gray-700 whitespace-pre-wrap">
                            {booking.question}
                        </p>

                    </div>


                    {/* Status */}

                    <div className="md:col-span-2 bg-white shadow rounded-xl p-6">

                        <h2 className="text-2xl font-bold mb-5">
                            Update Booking Status
                        </h2>

                        <div className="flex flex-wrap gap-4">

                            <button
                                disabled={updating}
                                onClick={() =>
                                    changeStatus("PENDING")
                                }
                                className="bg-yellow-500 text-white px-5 py-3 rounded-lg disabled:opacity-50"
                            >
                                Pending
                            </button>

                            <button
                                disabled={updating}
                                onClick={() =>
                                    changeStatus("CONFIRMED")
                                }
                                className="bg-green-500 text-white px-5 py-3 rounded-lg disabled:opacity-50"
                            >
                                Confirmed
                            </button>

                            <button
                                disabled={updating}
                                onClick={() =>
                                    changeStatus("COMPLETED")
                                }
                                className="bg-blue-500 text-white px-5 py-3 rounded-lg disabled:opacity-50"
                            >
                                Completed
                            </button>

                            <button
                                disabled={updating}
                                onClick={() =>
                                    changeStatus("CANCELLED")
                                }
                                className="bg-red-500 text-white px-5 py-3 rounded-lg disabled:opacity-50"
                            >
                                Cancelled
                            </button>

                        </div>

                    </div>

                </div>

            </div>

        </MainLayout>
    );
}

export default BookingDetails;