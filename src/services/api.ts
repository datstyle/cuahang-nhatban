import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.DEV
        ? "/mockapi/api/v1"
        : "https://6b052ff5db01cf4636082dad.mockapi.io/api/v1",
    timeout: 10000,
});
export default api;
