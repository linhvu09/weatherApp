import {
    BackendPlaylist,
    PlaylistTrackItem,
    SimplifiedTrack,
    SpotifyPlaylist,
} from "@/types/playlist";
import { apiClient } from "../api-client";
import { userApiClient } from "../api-user-be";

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
            // ✅ Trả về data.data thay vì data
            return response.data.data || [];
        } catch (error) {
            console.error("Lỗi khi lấy playlist của user:", error);
            return [];
        }
    }

    async getFollowedPlaylists(): Promise<BackendPlaylist[]> {
        try {
            const response = await userApiClient.get<
                ApiResponse<BackendPlaylist[]>
            >("/api/playlists/followed");
            // ✅ Trả về data.data thay vì data
            return response.data.data || [];
        } catch (error) {
            console.error("Lỗi khi lấy playlist đã follow:", error);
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

    async updatePlaylist(
        playlistId: string,
        data: {
            name?: string;
            description?: string;
            isPublic?: boolean;
        },
    ): Promise<BackendPlaylist | null> {
        try {
            const response = await userApiClient.put<
                ApiResponse<BackendPlaylist>
            >(`/api/playlists/${playlistId}`, data);
            return response.data.data;
        } catch (error) {
            console.error("Lỗi khi cập nhật playlist:", error);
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

    async addSongToPlaylist(
        playlistId: string,
        songId: string,
    ): Promise<BackendPlaylist | null> {
        try {
            const response = await userApiClient.post<
                ApiResponse<BackendPlaylist>
            >(`/api/playlists/${playlistId}/songs`, { songId });
            return response.data.data;
        } catch (error) {
            console.error("Lỗi khi thêm bài hát vào playlist:", error);
            throw error;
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
        } catch (error) {
            console.error("Lỗi khi xóa bài hát khỏi playlist:", error);
            throw error;
        }
    }

    async followPlaylist(playlistId: string): Promise<any> {
        try {
            const response = await userApiClient.post(
                `/api/playlists/${playlistId}/follow`,
            );
            return response.data;
        } catch (error) {
            console.error("Lỗi khi follow playlist:", error);
            throw error;
        }
    }

    async unfollowPlaylist(playlistId: string): Promise<void> {
        try {
            await userApiClient.delete(`/api/playlists/${playlistId}/unfollow`);
        } catch (error) {
            console.error("Lỗi khi unfollow playlist:", error);
            throw error;
        }
    }
}

export const playlistService = new PlaylistService();
