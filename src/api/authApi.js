import api from "./axios";

const authApi = {

    async login(data) {

        const response = await api.post(
            "/admin/login",
            data
        );

        return response.data;
    }

};

export default authApi;