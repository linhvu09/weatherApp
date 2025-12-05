import { TrackMockData } from "@/types/player";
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

    async getLocalLikedSongs() {
        try {
            const key = await getLikedSongsKey();
            const data = await AsyncStorage.getItem(key);

            if (!data) {
                console.log(`[${key}] No liked songs found`);
                return [];
            }

            const songs = JSON.parse(data);

            if (!Array.isArray(songs)) {
                console.error(`[${key}] Invalid data format, expected array`);
                return [];
            }

            console.log(`[${key}] Local liked songs:`, songs.length);

            return songs;
        } catch (error) {
            console.error("Error getting local liked songs:", error);
            return [];
        }
    }

    async getLikedSongs() {
        return await this.getLocalLikedSongs();
    }

    async isLikedSong(songId: string): Promise<boolean> {
        try {
            const likedSongs = await this.getLocalLikedSongs();

            if (!Array.isArray(likedSongs)) {
                console.error("isLikedSong: likedSongs is not an array");
                return false;
            }

            const isLiked = likedSongs.some(
                (song) => song.track._id === songId,
            );
            console.log(`Check liked status for ${songId}:`, isLiked);
            return isLiked;
        } catch (error) {
            console.error("Error checking liked status:", error);
            return false;
        }
    }

    async likeSong(
        songId: string,
        songData?: {
            name: string;
            artists: string[];
            preview_url: string;
        },
    ): Promise<{ message: string }> {
        try {
            const likedSongs = await this.getLocalLikedSongs();

            if (!Array.isArray(likedSongs)) {
                console.error("likeSong: likedSongs is not an array");
                throw new Error("Invalid liked songs data");
            }

            if (likedSongs.some((song) => song.track._id === songId)) {
                console.log("⚠️ Bài hát đã được thích rồi");
                return { message: "Bài hát đã được thích" };
            }

            const newLikedSong = {
                _id: songId,
                track: {
                    _id: songId,
                    name: songData?.name || "Unknown Song",
                    artists: songData?.artists || [],
                    preview_url: songData?.preview_url || "",
                },
                likedAt: new Date().toISOString(),
            };

            const updatedSongs = [newLikedSong, ...likedSongs];
            const key = await getLikedSongsKey();
            await AsyncStorage.setItem(key, JSON.stringify(updatedSongs));

            console.log("💚 Liked song:", songData?.name || songId);
            return { message: "Đã thêm vào bài hát yêu thích" };
        } catch (error) {
            console.error("Error liking song:", error);
            throw error;
        }
    }

    async unlikeSong(songId: string): Promise<{ message: string }> {
        try {
            const likedSongs = await this.getLocalLikedSongs();

            if (!Array.isArray(likedSongs)) {
                console.error("unlikeSong: likedSongs is not an array");
                throw new Error("Invalid liked songs data");
            }

            const updatedSongs = likedSongs.filter(
                (song) => song.track._id !== songId,
            );

            const key = await getLikedSongsKey();
            await AsyncStorage.setItem(key, JSON.stringify(updatedSongs));

            console.log("💔 Unliked song:", songId);
            return { message: "Đã xóa khỏi bài hát yêu thích" };
        } catch (error) {
            console.error("Error unliking song:", error);
            throw error;
        }
    }

    async toggleLike(
        songId: string,
        songData?: {
            name: string;
            artists: string[];
            preview_url: string;
        },
    ): Promise<boolean> {
        const isLiked = await this.isLikedSong(songId);

        if (isLiked) {
            await this.unlikeSong(songId);
            return false;
        } else {
            await this.likeSong(songId, songData);
            return true;
        }
    }

    async getLikedSongsCount(): Promise<number> {
        const songs = await this.getLocalLikedSongs();
        return Array.isArray(songs) ? songs.length : 0;
    }

    async clearLocalLikedSongs(): Promise<void> {
        try {
            const key = await getLikedSongsKey();
            await AsyncStorage.removeItem(key);
            console.log(`🗑️ Cleared all liked songs for key: ${key}`);
        } catch (error) {
            console.error("Error clearing liked songs:", error);
        }
    }
}

export const trackService = new TrackService();
