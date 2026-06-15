import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080", // Aapka backend URL
});

// Request interceptor: Har API call ke sath Token bhejne ke liye
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;