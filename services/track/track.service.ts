import { RecentlyPlayedTrack, TrackMockData } from "@/types/player";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiClient } from "../api-client";
import { userApiClient } from "../api-user-be";
import { authService } from "../auth/auth.service";
import { radioTrackIds } from "@/data/radioTracks";

const getLikedSongsKey = async (): Promise<string> => {
    const userId = await authService.getCurrentUserId();
    return `likedSongs_${userId}`;
};

const getRecentlyPlayedKey = async (): Promise<string> => {
    const userId = await authService.getCurrentUserId();
    return `recentlyPlayed_${userId}`;
};

export class TrackService {
    async getTrackById(trackId: string): Promise<TrackMockData> {
        const response = await userApiClient.get(`api/tracks/${trackId}`);
        return response.data?.data || response.data;
    }

    async getLocalLikedSongs() {
        try {
            const key = await getLikedSongsKey();
            const data = await AsyncStorage.getItem(key);
            if (!data) return [];
            const songs = JSON.parse(data);
            return Array.isArray(songs) ? songs : [];
        } catch {
            return [];
        }
    }

    async getLikedSongs() {
        return await this.getLocalLikedSongs();
    }

    async isLikedSong(songId: string): Promise<boolean> {
        try {
            const likedSongs = await this.getLocalLikedSongs();
            return Array.isArray(likedSongs)
                ? likedSongs.some((song) => song.track._id === songId)
                : false;
        } catch {
            return false;
        }
    }

    async likeSong(
        songId: string,
        songData?: {
            name: string;
            artists: string[];
            preview_url: string;
            imageUrl?: string;
        },
    ): Promise<{ message: string }> {
        const likedSongs = await this.getLocalLikedSongs();

        if (likedSongs.some((song) => song.track._id === songId)) {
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

        return { message: "Đã thêm vào bài hát yêu thích" };
    }

    async unlikeSong(songId: string): Promise<{ message: string }> {
        const likedSongs = await this.getLocalLikedSongs();
        const updatedSongs = likedSongs.filter(
            (song) => song.track._id !== songId,
        );

        const key = await getLikedSongsKey();
        await AsyncStorage.setItem(key, JSON.stringify(updatedSongs));

        return { message: "Đã xóa khỏi bài hát yêu thích" };
    }

    async toggleLike(
        songId: string,
        songData?: {
            name: string;
            artists: string[];
            preview_url: string;
            imageUrl?: string;
        },
    ): Promise<boolean> {
        const isLiked = await this.isLikedSong(songId);
        if (isLiked) {
            await this.unlikeSong(songId);
            return false;
        }
        await this.likeSong(songId, songData);
        return true;
    }

    async getLikedSongsCount(): Promise<number> {
        const songs = await this.getLocalLikedSongs();
        return Array.isArray(songs) ? songs.length : 0;
    }

    async clearLocalLikedSongs(): Promise<void> {
        const key = await getLikedSongsKey();
        await AsyncStorage.removeItem(key);
    }

    async addToRecentlyPlayed(
        songId: string,
        songData: {
            name: string;
            artists: string[];
            preview_url: string;
            album?: {
                images: Array<{ url: string }>;
            };
            imageUrl?: string;
        },
    ): Promise<void> {
        try {
            const key = await getRecentlyPlayedKey();
            const data = await AsyncStorage.getItem(key);
            const recentlyPlayed: RecentlyPlayedTrack[] = data
                ? JSON.parse(data)
                : [];

            const filtered = recentlyPlayed.filter(
                (item) => item.track._id !== songId,
            );

            const newEntry: RecentlyPlayedTrack = {
                _id: songId,
                track: {
                    _id: songId,
                    name: songData.name,
                    artists: songData.artists,
                    preview_url: songData.preview_url,
                    album: songData.album,
                },
                playedAt: new Date().toISOString(),
            };

            const updated = [newEntry, ...filtered].slice(0, 50);
            await AsyncStorage.setItem(key, JSON.stringify(updated));
        } catch {}
    }

    async getRecentlyPlayed(
        limit: number = 20,
    ): Promise<RecentlyPlayedTrack[]> {
        try {
            const key = await getRecentlyPlayedKey();
            const data = await AsyncStorage.getItem(key);
            if (!data) return [];
            const tracks = JSON.parse(data);
            return Array.isArray(tracks) ? tracks.slice(0, limit) : [];
        } catch {
            return [];
        }
    }

    async clearRecentlyPlayed(): Promise<void> {
        const key = await getRecentlyPlayedKey();
        await AsyncStorage.removeItem(key);
    }

    async getRecentlyPlayedCount(): Promise<number> {
        const tracks = await this.getRecentlyPlayed(999);
        return tracks.length;
    }

    async searchTracks(query: string, limit: number = 20): Promise<any[]> {
        try {
            const response = await apiClient.get("/search", {
                params: {
                    q: query,
                    type: "track",
                    limit,
                    market: "VN",
                },
            });
            console.log(response);

            return response.data?.tracks?.items || [];
        } catch (error) {
            console.error("Search tracks error:", error);
            return [];
        }
    }

    async getRecommendations(
        trackId: string,
        limit: number = 20,
    ): Promise<any[]> {
        try {
            // Lấy track IDs từ kho cố định
            const trackIds = radioTrackIds
                .filter((id) => id !== trackId)
                .slice(0, limit);

            // Lấy thông tin chi tiết của từng track
            const trackPromises = trackIds.map(async (id) => {
                try {
                    // Lấy thông tin từ Spotify API
                    const response = await apiClient.get(`/tracks/${id}`, {
                        params: { market: "VN" },
                    });

                    const track = response.data;

                    // Fetch preview_url từ backend (giống như search)
                    try {
                        const backendData = await this.getTrackById(id);
                        if (backendData.preview_url) {
                            track.preview_url = backendData.preview_url;
                        }
                    } catch (error) {
                        console.log(`No backend preview for track ${id}`);
                    }

                    return track;
                } catch (error) {
                    console.error(`Error fetching track ${id}:`, error);
                    return null;
                }
            });

            const tracks = await Promise.all(trackPromises);
            // Loại bỏ các track lỗi (null)
            return tracks.filter((t) => t !== null);
        } catch (error) {
            console.error("Get recommendations error:", error);
            return [];
        }
    }
}

export const trackService = new TrackService();
