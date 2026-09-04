import { Link, useLocation } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";

function PaymentSuccess() {

    const location = useLocation();

    const bookingId =
        location.state?.bookingId;


    return (

        <MainLayout>

            <div className="min-h-[75vh] flex items-center justify-center px-5">

                <div className="w-full max-w-lg bg-white shadow-xl rounded-2xl p-10 text-center">

                    {/* Success Icon */}

                    <div className="w-20 h-20 mx-auto rounded-full bg-green-100 flex items-center justify-center">

                        <span className="text-4xl text-green-600">
                            ✓
                        </span>

                    </div>


                    <h1 className="text-4xl font-bold text-green-600 mt-6">

                        Payment Successful!

                    </h1>


                    <p className="text-gray-600 mt-4">

                        Your consultation booking has been successfully confirmed.

                    </p>


                    {bookingId && (

                        <div className="mt-6 bg-yellow-50 rounded-lg p-4">

                            <p className="text-gray-600">
                                Booking ID
                            </p>

                            <p className="text-2xl font-bold text-yellow-600">
                                #{bookingId}
                            </p>

                        </div>

                    )}


                    <p className="text-gray-600 mt-6">

                        Our astrologer will contact you regarding your consultation.

                    </p>


                    <div className="flex flex-col sm:flex-row gap-4 mt-8">

                        <Link
                            to="/"
                            className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white py-3 rounded-lg font-semibold"
                        >
                            Go To Home
                        </Link>

                        <Link
                            to="/services"
                            className="flex-1 border border-yellow-500 text-yellow-600 hover:bg-yellow-50 py-3 rounded-lg font-semibold"
                        >
                            View Services
                        </Link>

                    </div>

                </div>

            </div>

        </MainLayout>
    );
}

export default PaymentSuccess;