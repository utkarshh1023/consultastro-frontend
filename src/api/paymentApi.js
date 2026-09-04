import api from "./axios";

const paymentApi = {

    async createOrder(bookingId) {

        const response = await api.post(
            "/payment/create-order",
            {
                bookingId
            }
        );

        return response.data;
    },


    async verifyPayment(data) {

        const response = await api.post(
            "/payment/verify",
            data
        );

        return response.data;
    }

};

export default paymentApi;