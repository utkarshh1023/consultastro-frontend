import api from "./axios";

const bookingApi = {

    // User creates booking
    async createBooking(data) {

        const response = await api.post(
            "/bookings",
            data
        );

        return response.data;
    },


    // Admin gets all bookings
    async getAllBookings() {

        const response = await api.get(
            "/admin/bookings"
        );

        return response.data;
    },


    // Admin gets one booking
    async getBookingById(id) {

        const response = await api.get(
            `/admin/bookings/${id}`
        );

        return response.data;
    },


    // Admin changes booking status
    async updateBookingStatus(id, status) {

        const response = await api.patch(
            `/admin/bookings/${id}/status`,
            {
                bookingStatus: status
            }
        );

        return response.data;
    }

};

export default bookingApi;