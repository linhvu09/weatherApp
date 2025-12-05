import { LikedSong, TrackMockData } from "@/types/player";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { userApiClient } from "../api-user-be";
import { authService } from "../auth/auth.service";

const getLikedSongsKey = async (): Promise<string> => {
    const userId = await authService.getCurrentUserId();
    return `likedSongs_${userId}`;
};

export class TrackService {
    async getTrackById(trackId: string): Promise<TrackMockData> {
        try {
            const response = await userApiClient.get(`api/tracks/${trackId}`);
            return response.data?.data || response.data;
        } catch (error: any) {
            throw error;
        }
    }

    async getLocalLikedSongs(): Promise<LikedSong[]> {
        try {
            const key = await getLikedSongsKey();
            const data = await AsyncStorage.getItem(key);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    }

    async syncLikedSongsFromBackend(): Promise<LikedSong[]> {
        try {
            const response = await userApiClient.get("/api/songs/liked");
            const songs: LikedSong[] = response.data;

            const key = await getLikedSongsKey();
            await AsyncStorage.setItem(key, JSON.stringify(songs));

            return songs;
        } catch (error: any) {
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

    async getLikedSongs(): Promise<LikedSong[]> {
        try {
            const localSongs = await this.getLocalLikedSongs();
            if (localSongs.length > 0) return localSongs;
            return await this.syncLikedSongsFromBackend();
        } catch {
            return [];
        }
    }

    async likeSong(songId: string): Promise<{ message: string }> {
        try {
            const response = await userApiClient.post(
                `/api/songs/${songId}/like`,
            );
            await this.syncLikedSongsFromBackend();
            return response.data;
        } catch (error: any) {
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
            await this.syncLikedSongsFromBackend();
            return response.data;
        } catch (error: any) {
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
            const likedSongs = await this.getLocalLikedSongs();
            return likedSongs.some((song) => song.track._id === songId);
        } catch {
            return false;
        }
    }

    async clearLocalLikedSongs(): Promise<void> {
        try {
            const key = await getLikedSongsKey();
            await AsyncStorage.removeItem(key);
        } catch {}
    }

    async getLikedSongsCount(): Promise<number> {
        const songs = await this.getLocalLikedSongs();
        return songs.length;
    }
}

export const trackService = new TrackService();
