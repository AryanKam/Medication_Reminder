import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:5000",
    timeout: 10000,
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        console.log("📤 API Request:", config.method.toUpperCase(), config.url);
        return config;
    },
    (error) => {
        console.error("❌ Request interceptor error:", error);
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => {
        console.log("✅ API Response:", response.status, response.config.url);
        return response;
    },
    (error) => {
        console.error("❌ API Error:", error.message);

        if (error.response) {
            console.error("   Status:", error.response.status);
            console.error("   Data:", error.response.data);
        } else if (error.request) {
            console.error("   No response from server");
            console.error("   Backend URL:", api.defaults.baseURL);
        }

        return Promise.reject(error);
    }
);

export default api;
