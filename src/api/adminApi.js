import api from "./axios";

const adminApi = {

    async login(loginData) {

        const response = await api.post(
            "/admin/login",
            loginData
        );

        return response.data;

    }

};

export default adminApi;