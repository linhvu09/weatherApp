import AsyncStorage from "@react-native-async-storage/async-storage";
import axios, { AxiosHeaders } from "axios";

export const userApiClient = axios.create({
    baseURL:
        process.env.EXPO_PUBLIC_USER_API_BASE_URL || "http://localhost:3000",
    timeout: 15000,
    headers: {
        "Content-Type": "application/json",
    },
});

userApiClient.interceptors.request.use(
    async (config) => {
        const url = (config.url || "").toString();

        // Bỏ qua token cho các endpoint auth
        const isAuthEndpoint =
            url.startsWith("/api/auth") ||
            url.includes("/api/auth/login") ||
            url.includes("/api/auth/register") ||
            url.includes("/api/auth/google") ||
            url.includes("/api/auth/facebook");

        if (!isAuthEndpoint) {
            const token = await AsyncStorage.getItem("userToken");
            if (token) {
                config.headers = AxiosHeaders.from(config.headers);
                (config.headers as any).Authorization = `Bearer ${token}`;
            }
        }

        return config;
    },
    (error) => Promise.reject(error),
);

userApiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            const status = error.response.status;
            const url = error.config?.url || "";

            // Không log lỗi 404 vì có thể là bài hát không có preview (bình thường)
            if (status === 404) {
                return Promise.reject(error);
            }

            // Không log lỗi 500 cho endpoint public playlists (không ảnh hưởng chức năng chính)
            if (status >= 500 && url.includes("/api/playlists/public")) {
                return Promise.reject(error);
            }

            if (status === 401) {
                console.error("Unauthorized - Token hết hạn hoặc không hợp lệ");
            } else if (status === 403) {
                console.error("Forbidden - Không có quyền truy cập");
            } else if (status >= 500) {
                console.error("Server Error - Backend đang gặp sự cố");
            } else {
                console.error("API Error:", error.response.data);
            }
        } else if (error.request) {
            console.error(
                "Network Error - Không kết nối được backend:",
                error.message,
            );
        } else {
            console.error("Error:", error.message);
        }
        return Promise.reject(error);
    },
);
