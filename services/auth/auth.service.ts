import { UpdateProfileData } from "@/types";
import type {
    AuthResponse,
    LoginCredentials,
    RegisterData,
    User,
} from "@/types/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as WebBrowser from "expo-web-browser";
import { userApiClient } from "../api-user-be";

WebBrowser.maybeCompleteAuthSession();

class AuthService {
    async login(credentials: LoginCredentials): Promise<AuthResponse> {
        try {
            const response = await userApiClient.post(
                "/api/auth/login",
                credentials,
            );

            const { token, user } = response.data.data;

            await AsyncStorage.setItem("userToken", token);
            await AsyncStorage.setItem("user", JSON.stringify(user));

            return { token, user };
        } catch (error: any) {
            console.error(
                "Lỗi đăng nhập:",
                error.response?.data || error.message,
            );
            throw error;
        }
    }

    async register(data: RegisterData): Promise<AuthResponse> {
        try {
            const response = await userApiClient.post(
                "/api/auth/register",
                data,
            );

            const { token, user } = response.data?.data;

            if (!token || !user)
                throw new Error("Backend không trả về dữ liệu");

            await AsyncStorage.setItem("userToken", token);
            await AsyncStorage.setItem("user", JSON.stringify(user));

            return { token, user };
        } catch (error: any) {
            console.error(
                "Lỗi đăng ký:",
                error.response?.data || error.message,
            );
            throw error;
        }
    }

    async loginWithGoogle(): Promise<AuthResponse | null> {
        try {
            const baseUrl = userApiClient.defaults.baseURL;
            const authUrl = `${baseUrl}/api/auth/google`;
            const appRedirect = "musicapp://auth/callback";

            const result = await WebBrowser.openAuthSessionAsync(
                authUrl,
                appRedirect,
            );

            if (result.type !== "success") return null;

            const url = new URL(result.url);
            const token = url.searchParams.get("token");
            const userParam = url.searchParams.get("user");
            const error = url.searchParams.get("error");

            if (error) throw new Error(decodeURIComponent(error));
            if (!token || !userParam)
                throw new Error("Không nhận được dữ liệu");

            const user: User = JSON.parse(decodeURIComponent(userParam));

            await AsyncStorage.setItem("userToken", token);
            await AsyncStorage.setItem("user", JSON.stringify(user));

            return { token, user };
        } catch (error: any) {
            console.error("Lỗi đăng nhập Google:", error.message);
            return null;
        }
    }

    async loginWithFacebook(): Promise<AuthResponse | null> {
        try {
            const baseUrl = userApiClient.defaults.baseURL;
            const authUrl = `${baseUrl}/api/auth/facebook`;
            const appRedirect = "musicapp://auth/callback";

            const result = await WebBrowser.openAuthSessionAsync(
                authUrl,
                appRedirect,
            );

            if (result.type !== "success") return null;

            const url = new URL(result.url);
            const token = url.searchParams.get("token");
            const userParam = url.searchParams.get("user");
            const error = url.searchParams.get("error");

            if (error) throw new Error(decodeURIComponent(error));
            if (!token || !userParam)
                throw new Error("Không nhận được dữ liệu");

            const user: User = JSON.parse(decodeURIComponent(userParam));

            await AsyncStorage.setItem("userToken", token);
            await AsyncStorage.setItem("user", JSON.stringify(user));

            return { token, user };
        } catch (error: any) {
            console.error("Lỗi đăng nhập Facebook:", error.message);
            return null;
        }
    }

    async logout(): Promise<void> {
        try {
            await AsyncStorage.multiRemove(["userToken", "user"]);
        } catch (error) {
            console.error("Lỗi khi đăng xuất:", error);
        }
    }

    async getStoredUser(): Promise<User | null> {
        try {
            const userString = await AsyncStorage.getItem("user");
            return userString ? JSON.parse(userString) : null;
        } catch (error) {
            console.error("Lỗi đọc user:", error);
            return null;
        }
    }

    async getStoredToken(): Promise<string | null> {
        try {
            return await AsyncStorage.getItem("userToken");
        } catch (error) {
            console.error("Lỗi đọc token:", error);
            return null;
        }
    }

    async isAuthenticated(): Promise<boolean> {
        const token = await this.getStoredToken();
        return token !== null;
    }

    async updateStoredUser(user: User): Promise<void> {
        try {
            await AsyncStorage.setItem("user", JSON.stringify(user));
        } catch (error) {
            console.error("Lỗi cập nhật user:", error);
        }
    }

    async getCurrentUserId(): Promise<string | null> {
        try {
            const user = await this.getStoredUser();
            return user?._id || null;
        } catch (error) {
            console.error("Lỗi lấy user ID:", error);
            return null;
        }
    }

    async updateProfile(data: UpdateProfileData): Promise<any> {
        try {
            const response = await userApiClient.put("/api/auth/me", data);

            const { user } = response.data.data;

            await this.updateStoredUser(user);
            return {
                user,
                message:
                    response.data.message || "Profile updated successfully",
            };
        } catch (error: any) {
            if (error.response?.status === 403) {
                throw new Error(
                    "Tài khoản đăng nhập qua mạng xã hội không thể cập nhật thông tin này",
                );
            }

            console.error(
                "Lỗi cập nhật profile:",
                error.response?.data || error.message,
            );
            throw new Error(
                error.response?.data?.message || "Không thể cập nhật thông tin",
            );
        }
    }
}

export const authService = new AuthService();
