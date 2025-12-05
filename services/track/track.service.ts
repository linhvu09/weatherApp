import { LikedSong, TrackMockData } from "@/types/player";
import { userApiClient } from "../api-user-be";

export class TrackService {
    async getTrackById(trackId: string): Promise<TrackMockData> {
        try {
            console.log("Calling backend API: GET /api/tracks/" + trackId);
            const response = await userApiClient.get(`api/tracks/${trackId}`);
            console.log(
                "📦 Backend full response:",
                JSON.stringify(response.data, null, 2),
            );
            return response.data?.data || response.data;
        } catch (error: any) {
            console.error(
                "Backend API Error:",
                error.response?.status,
                error.response?.data || error.message,
            );
            throw error;
        }
    }
    async getLikedSongs(): Promise<LikedSong[]> {
        try {
            const response = await userApiClient.get("/api/songs/liked");
            console.log("Lấy liked songs thành công:", response.data.length);
            return response.data;
        } catch (error: any) {
            console.error("Lỗi khi tải bài hát đã thích:", error);

            if (error.response?.status === 403) {
                throw new Error(
                    "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
                );
            }

            if (error.response?.status === 401) {
                throw new Error("Vui lòng đăng nhập để xem bài hát đã thích.");
            }

            throw error;
        }
    }

    async likeSong(songId: string): Promise<{ message: string }> {
        try {
            const response = await userApiClient.post(
                `/api/songs/${songId}/like`,
            );
            console.log("Thích bài hát thành công");
            return response.data;
        } catch (error: any) {
            console.error("Lỗi khi thích bài hát:", error);

            if (error.response?.status === 403) {
                throw new Error("Không có quyền thực hiện thao tác này");
            }

            if (error.response?.status === 404) {
                throw new Error("Không tìm thấy bài hát");
            }

            throw error;
        }
    }

    async unlikeSong(songId: string): Promise<{ message: string }> {
        try {
            const response = await userApiClient.delete(
                `/api/songs/${songId}/unlike`,
            );
            console.log("Bỏ thích bài hát thành công");
            return response.data;
        } catch (error: any) {
            console.error("Lỗi khi bỏ thích bài hát:", error);

            if (error.response?.status === 403) {
                throw new Error("Không có quyền thực hiện thao tác này");
            }

            if (error.response?.status === 404) {
                throw new Error("Không tìm thấy bài hát");
            }

            throw error;
        }
    }

    async isLikedSong(songId: string): Promise<boolean> {
        try {
            const likedSongs = await this.getLikedSongs();
            return likedSongs.some((song) => song.track._id === songId);
        } catch (error) {
            console.error("Lỗi khi kiểm tra trạng thái thích:", error);
            return false;
        }
    }
}
export const trackService = new TrackService();
