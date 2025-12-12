import {
    BackendPlaylist,
    PlaylistTrackItem,
    SimplifiedTrack,
    SpotifyPlaylist,
} from "@/types/playlist";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiClient } from "../api-client";
import { userApiClient } from "../api-user-be";
import { authService } from "../auth/auth.service";

interface PlaylistTracksResponse {
    tracks: SimplifiedTrack[];
    total: number;
    totalDuration: number;
}

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export interface FollowedPlaylist {
    id: string;
    name: string;
    imageUrl: string;
    owner?: string;
    followedAt: string;
}

const getFollowedPlaylistsKey = async (): Promise<string> => {
    const userId = await authService.getCurrentUserId();
    return `followedPlaylists_${userId}`;
};

type FollowChangeListener = (playlistId: string, isFollowing: boolean) => void;
const followListeners: FollowChangeListener[] = [];

const notifyFollowChange = (playlistId: string, isFollowing: boolean) => {
    followListeners.forEach((listener) => listener(playlistId, isFollowing));
};

const mapToSimplifiedTrack = (
    trackItem: PlaylistTrackItem,
    index: number,
): SimplifiedTrack | null => {
    const track = trackItem.track;
    if (!track) return null;

    return {
        id: `${track.id || "unknown"}-${index}`,
        originalId: track.id,
        title: track.name,
        artistName: track.artists.map((a) => a.name).join(", "),
        imageUrl: track.album.images[0]?.url || null,
        duration: track.duration_ms,
        preview_url: track.preview_url || null,
    } as SimplifiedTrack;
};

class PlaylistService {
    addFollowChangeListener(listener: FollowChangeListener): () => void {
        followListeners.push(listener);
        return () => {
            const index = followListeners.indexOf(listener);
            if (index > -1) {
                followListeners.splice(index, 1);
            }
        };
    }

    async getPlaylistTracksWithTotal(
        playlistId: string,
        limit?: number,
    ): Promise<PlaylistTracksResponse> {
        try {
            const res = await apiClient.get<SpotifyPlaylist>(
                `/playlists/${playlistId}`,
                {
                    params: {
                        fields: "id,name,images,tracks(total,items(track(id,name,artists(name),album(images),duration_ms,preview_url)))",
                        limit: limit ?? 100,
                    },
                },
            );

            const trackItems = res.data.tracks.items;
            const simplifiedTracks = trackItems
                .map(mapToSimplifiedTrack)
                .filter((t): t is SimplifiedTrack => t !== null);
            const totalDuration = simplifiedTracks.reduce(
                (sum, t) => sum + t.duration,
                0,
            );

            return {
                tracks: simplifiedTracks,
                total: res.data.tracks.total,
                totalDuration,
            };
        } catch (err) {
            console.error("getPlaylistTracksWithTotal error:", err);
            return { tracks: [], total: 0, totalDuration: 0 };
        }
    }

    async getPlaylistInfo(playlistId: string) {
        try {
            const res = await apiClient.get(`/playlists/${playlistId}`, {
                params: { fields: "name,images" },
            });
            const data = res.data;
            return {
                name: data.name || null,
                imageUrl: data.images[0]?.url || null,
            };
        } catch (err) {
            console.error("getPlaylistInfo error:", err);
            return { name: null, imageUrl: null };
        }
    }

    async createPlaylist(data: {
        name: string;
        description?: string;
        isPublic?: boolean;
    }): Promise<BackendPlaylist | null> {
        try {
            const res = await userApiClient.post<ApiResponse<BackendPlaylist>>(
                "/api/playlists",
                data,
            );
            return res.data.data;
        } catch (err) {
            console.error("createPlaylist error:", err);
            throw err;
        }
    }

    async getUserPlaylists(): Promise<BackendPlaylist[]> {
        try {
            const res =
                await userApiClient.get<ApiResponse<BackendPlaylist[]>>(
                    "/api/playlists/my",
                );
            return res.data.data || [];
        } catch (err) {
            console.error("getUserPlaylists error:", err);
            return [];
        }
    }

    async getPlaylistByIdFromBackend(
        playlistId: string,
    ): Promise<BackendPlaylist | null> {
        try {
            const res = await userApiClient.get<ApiResponse<BackendPlaylist>>(
                `/api/playlists/${playlistId}`,
            );
            return res.data.data;
        } catch (err) {
            console.error("getPlaylistByIdFromBackend error:", err);
            throw err;
        }
    }

    async deletePlaylist(playlistId: string): Promise<void> {
        try {
            await userApiClient.delete(`/api/playlists/${playlistId}`);
        } catch (err) {
            console.error("deletePlaylist error:", err);
            throw err;
        }
    }

    async getLocalFollowedPlaylists(): Promise<FollowedPlaylist[]> {
        try {
            const key = await getFollowedPlaylistsKey();
            const data = await AsyncStorage.getItem(key);
            return data ? JSON.parse(data) : [];
        } catch (err) {
            console.error("getLocalFollowedPlaylists error:", err);
            return [];
        }
    }

    async checkFollowStatus(playlistId: string): Promise<boolean> {
        try {
            const playlists = await this.getLocalFollowedPlaylists();
            return playlists.some((p) => p.id === playlistId);
        } catch (err) {
            console.error("checkFollowStatus error:", err);
            return false;
        }
    }

    async followPlaylist(
        playlistId: string,
        playlistData?: { name: string; imageUrl: string; owner?: string },
    ): Promise<void> {
        try {
            const playlists = await this.getLocalFollowedPlaylists();
            if (playlists.some((p) => p.id === playlistId)) return;

            let name = playlistData?.name || "Unknown Playlist";
            let imageUrl = playlistData?.imageUrl || "";
            let owner = playlistData?.owner;

            if (!playlistData) {
                const playlist =
                    await this.getPlaylistByIdFromBackend(playlistId);
                if (playlist) {
                    name = playlist.name;
                    imageUrl = playlist.coverImage || "";
                    owner =
                        typeof playlist.owner === "string"
                            ? playlist.owner
                            : (playlist.owner as any)?._id;
                }
            }

            const newPlaylist: FollowedPlaylist = {
                id: playlistId,
                name,
                imageUrl,
                owner,
                followedAt: new Date().toISOString(),
            };

            await AsyncStorage.setItem(
                await getFollowedPlaylistsKey(),
                JSON.stringify([newPlaylist, ...playlists]),
            );

            notifyFollowChange(playlistId, true);
        } catch (err) {
            console.error("followPlaylist error:", err);
            throw err;
        }
    }

    async unfollowPlaylist(playlistId: string): Promise<void> {
        try {
            const playlists = await this.getLocalFollowedPlaylists();
            const updated = playlists.filter((p) => p.id !== playlistId);
            await AsyncStorage.setItem(
                await getFollowedPlaylistsKey(),
                JSON.stringify(updated),
            );

            notifyFollowChange(playlistId, false);
        } catch (err) {
            console.error("unfollowPlaylist error:", err);
            throw err;
        }
    }

    async toggleFollow(
        playlistId: string,
        playlistData?: { name: string; imageUrl: string; owner?: string },
    ): Promise<boolean> {
        const isFollowing = await this.checkFollowStatus(playlistId);
        if (isFollowing) {
            await this.unfollowPlaylist(playlistId);
            return false;
        } else {
            await this.followPlaylist(playlistId, playlistData);
            return true;
        }
    }

    async getFollowingCount(): Promise<number> {
        const playlists = await this.getLocalFollowedPlaylists();
        return playlists.length;
    }

    async clearAllFollowedPlaylists(): Promise<void> {
        try {
            await AsyncStorage.removeItem(await getFollowedPlaylistsKey());
        } catch (err) {
            console.error("clearAllFollowedPlaylists error:", err);
        }
    }

    async updatePlaylist(
        playlistId: string,
        data: {
            name?: string;
            description?: string;
            isPublic?: boolean;
            coverImage?: string;
            imageUrl?: string;
        },
    ): Promise<BackendPlaylist> {
        try {
            const res = await userApiClient.put<ApiResponse<BackendPlaylist>>(
                `/api/playlists/${playlistId}`,
                data,
            );
            return res.data.data;
        } catch (err: any) {
            console.error("updatePlaylist error:", err.response?.data || err);
            throw new Error(
                err.response?.data?.message || "Không thể cập nhật playlist",
            );
        }
    }

    async addSongToPlaylist(
        playlistId: string,
        songs: Array<{
            songId: string;
            name: string;
            artists: string[];
            preview_url: string;
            image_url: string;
        }>,
    ): Promise<{ addedCount: number; skippedCount: number }> {
        try {
            const res = await userApiClient.post<
                ApiResponse<{
                    playlist: BackendPlaylist;
                    addedCount: number;
                    skippedCount: number;
                }>
            >(`/api/playlists/${playlistId}/songs`, { songs });
            return {
                addedCount: res.data.data.addedCount,
                skippedCount: res.data.data.skippedCount,
            };
        } catch (err: any) {
            console.error(
                "addSongToPlaylist error:",
                err.response?.data || err,
            );
            const message = err.response?.data?.message;
            if (message?.includes("đã có trong playlist"))
                throw new Error("Bài hát đã có trong playlist");
            if (message?.includes("Tất cả bài hát đã có"))
                throw new Error("Tất cả bài hát đã có trong playlist");
            throw new Error(message || "Không thể thêm bài hát vào playlist");
        }
    }

    async removeSongFromPlaylist(
        playlistId: string,
        songId: string,
    ): Promise<void> {
        try {
            await userApiClient.delete(
                `/api/playlists/${playlistId}/songs/${songId}`,
            );
        } catch (err: any) {
            console.error(
                "removeSongFromPlaylist error:",
                err.response?.data || err,
            );
            throw new Error(
                err.response?.data?.message ||
                    "Không thể xóa bài hát khỏi playlist",
            );
        }
    }

    async searchUserPlaylists(query: string): Promise<BackendPlaylist[]> {
        try {
            if (!query.trim()) return [];

            console.log(
                "[Search] Tìm kiếm playlist công khai với query:",
                query,
            );

            const res = await userApiClient.get<ApiResponse<BackendPlaylist[]>>(
                "/api/playlists/public",
                {
                    params: {
                        q: query,
                    },
                },
            );

            console.log(
                "[Search] Tìm thấy",
                res.data.data?.length || 0,
                "playlists",
            );
            return res.data.data || [];
        } catch (err: any) {
            console.log(
                "[Search] Lỗi khi tìm playlist:",
                err?.response?.status,
                err?.response?.data?.message || err.message,
            );
            // Trả về mảng rỗng nếu backend gặp lỗi
            return [];
        }
    }

    async searchPublicPlaylists(query: string): Promise<BackendPlaylist[]> {
        try {
            if (!query.trim()) return [];

            console.log("🔍 [NEW CODE] Tìm kiếm với query:", `"${query}"`);

            const res = await userApiClient.get<ApiResponse<BackendPlaylist[]>>(
                "/api/playlists/public",
                {
                    params: {
                        q: query.trim(),
                    },
                },
            );

            console.log(
                "📦 Backend trả về:",
                res.data.data?.length || 0,
                "playlists",
            );
            res.data.data?.forEach((p: any) => {
                console.log(
                    `   - "${p.name}" (owner: ${typeof p.owner === "string" ? p.owner : p.owner?.displayName})`,
                );
            });

            // Lọc CHỈ những playlist có TÊN chứa query (KHÔNG tìm trong tên owner)
            const filteredPlaylists = (res.data.data || []).filter(
                (playlist: BackendPlaylist) => {
                    const match = playlist.name
                        .toLowerCase()
                        .includes(query.trim().toLowerCase());
                    if (!match) {
                        console.log(
                            `   ❌ Loại bỏ: "${playlist.name}" (không chứa "${query}" trong tên)`,
                        );
                    }
                    return match;
                },
            );

            console.log(
                "✅ Sau khi lọc:",
                filteredPlaylists.length,
                "playlists",
            );
            filteredPlaylists.forEach((p: BackendPlaylist) => {
                console.log(`   ✓ "${p.name}"`);
            });

            return filteredPlaylists;
        } catch (err: any) {
            console.log(
                "[Search] Lỗi khi tìm playlist:",
                err?.response?.status,
                err?.response?.data?.message || err.message,
            );
            return [];
        }
    }
}

export const playlistService = new PlaylistService();
