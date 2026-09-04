import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import paymentApi from "../api/paymentApi";

function Payment() {

    const location = useLocation();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);

    const bookingId =
        location.state?.bookingId;

    const serviceName =
        location.state?.serviceName;

    const servicePrice =
        location.state?.servicePrice;


    useEffect(() => {

        if (!bookingId) {

            navigate("/services", {
                replace: true
            });

        }

    }, [bookingId, navigate]);


    async function handlePayment() {

        if (!bookingId) {

            alert("Booking information missing.");

            return;
        }

        try {

            setLoading(true);


            // =========================
            // CREATE RAZORPAY ORDER
            // =========================

            const order =
                await paymentApi.createOrder(
                    bookingId
                );


            // =========================
            // RAZORPAY CHECKOUT
            // =========================

            const options = {

                key:
                    import.meta.env
                        .VITE_RAZORPAY_KEY,

                amount:
                    order.amount,

                currency:
                    order.currency,

                name:
                    "ConsultASTRO",

                description:
                    serviceName ||
                    "Astrology Consultation",

                order_id:
                    order.orderId,


                handler:
                    async function (response) {

                        try {

                            // =========================
                            // VERIFY PAYMENT
                            // =========================

                            const verifyData = {

                                bookingId:
                                    Number(bookingId),

                                razorpayOrderId:
                                    response.razorpay_order_id,

                                razorpayPaymentId:
                                    response.razorpay_payment_id,

                                razorpaySignature:
                                    response.razorpay_signature

                            };


                            await paymentApi
                                .verifyPayment(
                                    verifyData
                                );


                            // =========================
                            // SUCCESS
                            // =========================

                            navigate(
                                "/payment-success",
                                {
                                    replace: true,
                                    state: {
                                        bookingId
                                    }
                                }
                            );

                        } catch (error) {

                            console.error(
                                "Payment verification error:",
                                error
                            );

                            alert(
                                error.response?.data?.message ||
                                "Payment verification failed."
                            );

                        }

                    },


                prefill: {

                    name: "",

                    email: "",

                    contact: ""

                },


                theme: {

                    color: "#eab308"

                }

            };


            if (!window.Razorpay) {

                alert(
                    "Razorpay is not loaded. Please refresh the page."
                );

                return;
            }


            const razorpay =
                new window.Razorpay(
                    options
                );


            razorpay.on(
                "payment.failed",
                function (response) {

                    console.error(
                        "Payment failed:",
                        response
                    );

                    alert(
                        response.error?.description ||
                        "Payment failed."
                    );

                }
            );


            razorpay.open();

        } catch (error) {

            console.error(
                "Create order error:",
                error
            );

            alert(
                error.response?.data?.message ||
                error.response?.data ||
                "Unable to start payment."
            );

        } finally {

            setLoading(false);

        }

    }


    if (!bookingId) {

        return null;
    }


    return (

        <MainLayout>

            <div className="min-h-[75vh] flex items-center justify-center px-5">

                <div className="w-full max-w-lg bg-white shadow-xl rounded-xl p-8">


                    <h1 className="text-3xl font-bold text-yellow-600 text-center">

                        Complete Your Payment

                    </h1>


                    <div className="mt-8 space-y-4">


                        <div className="flex justify-between border-b pb-3">

                            <span className="font-semibold">
                                Booking ID
                            </span>

                            <span>
                                #{bookingId}
                            </span>

                        </div>


                        <div className="flex justify-between border-b pb-3">

                            <span className="font-semibold">
                                Service
                            </span>

                            <span>
                                {serviceName}
                            </span>

                        </div>


                        <div className="flex justify-between text-xl font-bold">

                            <span>
                                Amount
                            </span>

                            <span className="text-yellow-600">
                                ₹{servicePrice}
                            </span>

                        </div>

                    </div>


                    <button
                        onClick={handlePayment}
                        disabled={loading}
                        className="w-full mt-8 bg-yellow-500 hover:bg-yellow-600 disabled:opacity-50 text-white py-4 rounded-lg font-semibold text-lg"
                    >

                        {loading
                            ? "Preparing Payment..."
                            : `Pay ₹${servicePrice}`
                        }

                    </button>


                    <p className="text-center text-sm text-gray-500 mt-4">

                        You will be redirected to secure Razorpay checkout.

                    </p>

                </div>

            </div>

        </MainLayout>

    );
}

export default Payment;