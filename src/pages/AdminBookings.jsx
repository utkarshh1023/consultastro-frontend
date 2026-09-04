import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import bookingApi from "../api/bookingApi";

function AdminBookings() {

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadBookings() {
            try {
                const data =
                    await bookingApi.getAllBookings();

                setBookings(data);
            } catch (error) {
                console.error(error);
                alert(
                    error.response?.data ||
                    "Unable to load bookings"
                );
            } finally {
                setLoading(false);
            }
        }

        loadBookings();
    }, []);

    return (

        <MainLayout>

            <div className="max-w-7xl mx-auto py-10 px-5">

                <h1 className="text-4xl font-bold text-yellow-600 mb-8">
                    Admin Bookings
                </h1>

                {loading ? (

                    <p>Loading bookings...</p>

                ) : bookings.length === 0 ? (

                    <p className="text-gray-600">
                        No bookings found.
                    </p>

                ) : (

                    <div className="overflow-x-auto bg-white shadow rounded-xl">

                        <table className="w-full">

                            <thead className="bg-yellow-500 text-white">

                                <tr>

                                    <th className="p-4 text-left">
                                        ID
                                    </th>

                                    <th className="p-4 text-left">
                                        Name
                                    </th>

                                    <th className="p-4 text-left">
                                        Service
                                    </th>

                                    <th className="p-4 text-left">
                                        Payment
                                    </th>

                                    <th className="p-4 text-left">
                                        Status
                                    </th>

                                    <th className="p-4">
                                        Action
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {bookings.map((booking) => (

                                    <tr
                                        key={booking.bookingId}
                                        className="border-b"
                                    >

                                        <td className="p-4">
                                            {booking.bookingId}
                                        </td>

                                        <td className="p-4">
                                            {booking.fullName}
                                        </td>

                                        <td className="p-4">
                                            {booking.serviceName}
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
                                                className="bg-blue-500 text-white px-4 py-2 rounded"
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

        </MainLayout>
    );
}

export default AdminBookings;