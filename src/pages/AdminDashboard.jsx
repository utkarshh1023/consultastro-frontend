import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import bookingApi from "../api/bookingApi";

function AdminDashboard() {

    const navigate = useNavigate();

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadBookings() {
            try {
                const data = await bookingApi.getAllBookings();

                setBookings(data);
            } catch (error) {
                console.error(error);
                alert(
                    error.response?.data?.message ||
                    "Unable to load bookings"
                );
            } finally {
                setLoading(false);
            }
        }

        loadBookings();
    }, []);

    function logout() {

        localStorage.removeItem("token");

        navigate("/admin/login");

    }

    return (

        <MainLayout>

            <div className="max-w-7xl mx-auto py-10 px-5">

                {/* Header */}

                <div className="flex justify-between items-center mb-10">

                    <div>

                        <h1 className="text-4xl font-bold text-yellow-600">
                            Admin Dashboard
                        </h1>

                        <p className="text-gray-600 mt-2">
                            Manage consultation bookings
                        </p>

                    </div>

                    <button
                        onClick={logout}
                        className="bg-red-500 hover:bg-red-600 text-white px-5 py-3 rounded-lg"
                    >
                        Logout
                    </button>

                </div>


                {/* Bookings */}

                <div className="bg-white shadow-lg rounded-xl overflow-hidden">

                    <div className="p-6 border-b">

                        <h2 className="text-2xl font-bold">
                            Consultation Bookings
                        </h2>

                    </div>


                    {loading ? (

                        <div className="p-10 text-center">
                            Loading bookings...
                        </div>

                    ) : bookings.length === 0 ? (

                        <div className="p-10 text-center text-gray-500">
                            No bookings found.
                        </div>

                    ) : (

                        <div className="overflow-x-auto">

                            <table className="w-full">

                                <thead className="bg-yellow-500 text-white">

                                    <tr>

                                        <th className="p-4 text-left">
                                            ID
                                        </th>

                                        <th className="p-4 text-left">
                                            Customer
                                        </th>

                                        <th className="p-4 text-left">
                                            Service
                                        </th>

                                        <th className="p-4 text-left">
                                            Price
                                        </th>

                                        <th className="p-4 text-left">
                                            Payment
                                        </th>

                                        <th className="p-4 text-left">
                                            Status
                                        </th>

                                        <th className="p-4 text-left">
                                            Action
                                        </th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {bookings.map((booking) => (

                                        <tr
                                            key={booking.bookingId}
                                            className="border-b hover:bg-gray-50"
                                        >

                                            <td className="p-4">
                                                {booking.bookingId}
                                            </td>

                                            <td className="p-4 font-semibold">
                                                {booking.fullName}
                                            </td>

                                            <td className="p-4">
                                                {booking.serviceName}
                                            </td>

                                            <td className="p-4">
                                                ₹{booking.servicePrice}
                                            </td>

                                            <td className="p-4">
                                                {booking.paymentStatus}
                                            </td>

                                            <td className="p-4">
                                                {booking.bookingStatus}
                                            </td>

                                            <td className="p-4">

                                                <Link
                                                    to={`/admin/bookings/${booking.bookingId}`}
                                                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg"
                                                >
                                                    View
                                                </Link>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </div>

        </MainLayout>

    );
}

export default AdminDashboard;