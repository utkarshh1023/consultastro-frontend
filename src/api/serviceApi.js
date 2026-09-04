import api from "./axios";

const serviceApi = {

    async getAllServices() {

        const response =
            await api.get("/services");

        return response.data;
    },

    async getServiceById(id) {

        const response =
            await api.get(`/services/${id}`);

        return response.data;
    }

};

export default serviceApi;