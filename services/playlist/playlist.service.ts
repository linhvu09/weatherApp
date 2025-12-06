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

const mapToSimplifiedTrack = (
    trackItem: PlaylistTrackItem,
    index: number,
): SimplifiedTrack | null => {
    const track = trackItem.track;

    if (!track) {
        return null;
    }

    const uniqueId = `${track.id || "unknown"}-${index}`;
    const artistName = track.artists.map((artist) => artist.name).join(", ");
    const imageUrl = track.album.images[0]?.url || null;

    return {
        id: uniqueId,
        title: track.name,
        artistName: artistName,
        imageUrl: imageUrl,
        duration: track.duration_ms,
    };
};

class PlaylistService {
    async getPlaylistTracksWithTotal(
        playlistId: string,
        limit?: number,
    ): Promise<PlaylistTracksResponse> {
        try {
            const endpoint = `/playlists/${playlistId}`;
            const actualLimit = limit ?? 100;

            const response = await apiClient.get<SpotifyPlaylist>(endpoint, {
                params: {
                    fields: "id,name,images,tracks(total,items(track(id,name,artists(name),album(images),duration_ms)))",
                    limit: actualLimit,
                },
            });

            const playlistData = response.data;
            const trackItems = playlistData.tracks.items;
            const totalCount = playlistData.tracks.total;

            const simplifiedTracks: SimplifiedTrack[] = trackItems
                .map((item, index) => mapToSimplifiedTrack(item, index))
                .filter((track): track is SimplifiedTrack => track !== null);

            const totalDuration = simplifiedTracks.reduce(
                (sum, track) => sum + track.duration,
                0,
            );

            return {
                tracks: simplifiedTracks,
                total: totalCount,
                totalDuration: totalDuration,
            };
        } catch (error) {
            console.error(
                "Lỗi trong PlaylistService.getPlaylistTracksWithTotal:",
                error,
            );
            return { tracks: [], total: 0, totalDuration: 0 };
        }
    }

    async getPlaylistInfo(
        playlistId: string,
    ): Promise<{ name: string | null; imageUrl: string | null }> {
        try {
            const endpoint = `/playlists/${playlistId}`;
            const response = await apiClient.get(endpoint, {
                params: {
                    fields: "name,images",
                },
            });

            const data = response.data;
            return {
                name: data.name || null,
                imageUrl: data.images[0]?.url || null,
            };
        } catch (error) {
            console.error("Lỗi khi lấy thông tin playlist:", error);
            return {
                name: null,
                imageUrl: null,
            };
        }
    }

    async createPlaylist(data: {
        name: string;
        description?: string;
        isPublic?: boolean;
    }): Promise<BackendPlaylist | null> {
        try {
            const response = await userApiClient.post<
                ApiResponse<BackendPlaylist>
            >("/api/playlists", data);
            return response.data.data;
        } catch (error) {
            console.error("Lỗi khi tạo playlist:", error);
            throw error;
        }
    }

    async getUserPlaylists(): Promise<BackendPlaylist[]> {
        try {
            const response =
                await userApiClient.get<ApiResponse<BackendPlaylist[]>>(
                    "/api/playlists/my",
                );
            return response.data.data || [];
        } catch (error) {
            console.error("Lỗi khi lấy playlist của user:", error);
            return [];
        }
    }

    async getPlaylistByIdFromBackend(
        playlistId: string,
    ): Promise<BackendPlaylist | null> {
        try {
            const response = await userApiClient.get<
                ApiResponse<BackendPlaylist>
            >(`/api/playlists/${playlistId}`);
            return response.data.data;
        } catch (error) {
            console.error("Lỗi khi lấy chi tiết playlist:", error);
            throw error;
        }
    }

    async deletePlaylist(playlistId: string): Promise<void> {
        try {
            await userApiClient.delete(`/api/playlists/${playlistId}`);
        } catch (error) {
            console.error("Lỗi khi xóa playlist:", error);
            throw error;
        }
    }

    async getLocalFollowedPlaylists(): Promise<FollowedPlaylist[]> {
        try {
            const key = await getFollowedPlaylistsKey();
            const data = await AsyncStorage.getItem(key);
            const playlists = data ? JSON.parse(data) : [];
            console.log(`[${key}] Local followed playlists:`, playlists.length);
            return playlists;
        } catch (error) {
            console.error("Error getting followed playlists:", error);
            return [];
        }
    }

    async checkFollowStatus(playlistId: string): Promise<boolean> {
        try {
            const playlists = await this.getLocalFollowedPlaylists();
            const isFollowing = playlists.some((p) => p.id === playlistId);
            console.log(`Check follow status for ${playlistId}:`, isFollowing);
            return isFollowing;
        } catch (error) {
            console.error("Error checking follow status:", error);
            return false;
        }
    }

    async followPlaylist(
        playlistId: string,
        playlistData?: {
            name: string;
            imageUrl: string;
            owner?: string;
        },
    ): Promise<void> {
        try {
            const playlists = await this.getLocalFollowedPlaylists();

            if (playlists.some((p) => p.id === playlistId)) {
                console.log("⚠️ Playlist đã được follow rồi");
                return;
            }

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

            const updatedPlaylists = [newPlaylist, ...playlists];
            const key = await getFollowedPlaylistsKey();
            await AsyncStorage.setItem(key, JSON.stringify(updatedPlaylists));

            console.log("💚 Followed playlist:", name);
        } catch (error) {
            console.error("Error following playlist:", error);
            throw error;
        }
    }

    async unfollowPlaylist(playlistId: string): Promise<void> {
        try {
            const playlists = await this.getLocalFollowedPlaylists();
            const updatedPlaylists = playlists.filter(
                (p) => p.id !== playlistId,
            );

            const key = await getFollowedPlaylistsKey();
            await AsyncStorage.setItem(key, JSON.stringify(updatedPlaylists));

            console.log("💔 Unfollowed playlist:", playlistId);
        } catch (error) {
            console.error("Error unfollowing playlist:", error);
            throw error;
        }
    }

    async toggleFollow(
        playlistId: string,
        playlistData?: {
            name: string;
            imageUrl: string;
            owner?: string;
        },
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

    async getFollowedPlaylistsCount(): Promise<number> {
        return this.getFollowingCount();
    }

    async clearAllFollowedPlaylists(): Promise<void> {
        try {
            const key = await getFollowedPlaylistsKey();
            await AsyncStorage.removeItem(key);
            console.log(`🗑️ Cleared all followed playlists for key: ${key}`);
        } catch (error) {
            console.error("Error clearing followed playlists:", error);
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
            const response = await userApiClient.put<
                ApiResponse<BackendPlaylist>
            >(`/api/playlists/${playlistId}`, data);

            console.log(
                " Playlist updated successfully:",
                response.data.data.name,
            );
            return response.data.data;
        } catch (error: any) {
            console.error(
                " Error updating playlist:",
                error.response?.data || error,
            );
            throw new Error(
                error.response?.data?.message || "Không thể cập nhật playlist",
            );
        }
    }

    /**
     * Add single or multiple songs to playlist
     * @param playlistId - MongoDB playlist ID
     * @param songIds - Single song ID (string) or array of song IDs (string[])
     */
    async addSongToPlaylist(
        playlistId: string,
        songIds: string[],
    ): Promise<{ addedCount: number; skippedCount: number }> {
        try {
            const idsArray = Array.isArray(songIds) ? songIds : [songIds];
            const isSingle = !Array.isArray(songIds);

            // Prepare request body
            const requestBody = isSingle
                ? { songId: songIds }
                : { songIds: idsArray };

            const response = await userApiClient.post<
                ApiResponse<{
                    playlist: BackendPlaylist;
                    addedCount: number;
                    skippedCount: number;
                }>
            >(`/api/playlists/${playlistId}/songs`, requestBody);

            const { addedCount, skippedCount } = response.data.data;

            console.log(
                `✅ Added ${addedCount} song${addedCount > 1 ? "s" : ""} to playlist` +
                    (skippedCount > 0 ? ` (${skippedCount} skipped)` : ""),
            );

            return { addedCount, skippedCount };
        } catch (error: any) {
            console.error(
                "❌ Error adding song(s) to playlist:",
                error.response?.data || error,
            );

            if (
                error.response?.data?.message?.includes("đã có trong playlist")
            ) {
                throw new Error("Bài hát đã có trong playlist");
            }

            if (
                error.response?.data?.message?.includes("Tất cả bài hát đã có")
            ) {
                throw new Error("Tất cả bài hát đã có trong playlist");
            }

            throw new Error(
                error.response?.data?.message ||
                    "Không thể thêm bài hát vào playlist",
            );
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

            console.log(` Removed song ${songId} from playlist`);
        } catch (error: any) {
            console.error(
                " Error removing song:",
                error.response?.data || error,
            );
            throw new Error(
                error.response?.data?.message ||
                    "Không thể xóa bài hát khỏi playlist",
            );
        }
    }
}

export const playlistService = new PlaylistService();
