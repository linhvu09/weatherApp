import type {
    GetArtistAlbumsParams,
    GetArtistAlbumsResponse,
} from "@/types/artist";
import { LikedSong } from "@/types/player";
import { apiClient } from "../api-client";
import { userApiClient } from "../api-user-be";

class ArtistService {
    /**
     * Get top Vietnamese artists
     */
    async getTopArtists(limit: number = 10): Promise<any[]> {
        try {
            // Thử tìm bằng từ khóa "vietnam" thay vì genre
            const response = await apiClient.get("/search", {
                params: {
                    q: "vietnam",
                    type: "artist",
                    limit: limit,
                    market: "VN",
                },
            });

            return response.data.artists?.items || [];
        } catch (error) {
            console.error("Lỗi khi tải top artists:", error);
            return [];
        }
    }

    async getArtistAlbums(
        params: GetArtistAlbumsParams,
    ): Promise<GetArtistAlbumsResponse> {
        if (!params.id || params.id.trim().length === 0) {
            throw new Error("ID nghệ sĩ không được để trống");
        }

        // Validate limit
        if (params.limit !== undefined) {
            if (params.limit < 1 || params.limit > 50) {
                throw new Error("Limit phải từ 1 đến 50");
            }
        }

        // Validate offset
        if (params.offset !== undefined && params.offset < 0) {
            throw new Error("Offset không được âm");
        }

        // Validate include_groups
        if (params.include_groups) {
            const validGroups = [
                "album",
                "single",
                "appears_on",
                "compilation",
            ];
            const groups = params.include_groups
                .split(",")
                .map((g) => g.trim());
            const invalidGroups = groups.filter(
                (g) => !validGroups.includes(g),
            );

            if (invalidGroups.length > 0) {
                throw new Error(
                    `Include_groups không hợp lệ: ${invalidGroups.join(", ")}. ` +
                        `Chỉ chấp nhận: ${validGroups.join(", ")}`,
                );
            }
        }

        try {
            const response = await apiClient.get<GetArtistAlbumsResponse>(
                `/artists/${params.id}/albums`,
                {
                    params: {
                        include_groups: params.include_groups,
                        market: params.market,
                        limit: params.limit ?? 20,
                        offset: params.offset ?? 0,
                    },
                },
            );

            return response.data;
        } catch (error: any) {
            if (error.response?.status === 404) {
                throw new Error("Không tìm thấy nghệ sĩ");
            }
            console.error("Lỗi khi tải albums của nghệ sĩ:", error);
            throw error;
        }
    }

    async getLikedSongs(): Promise<LikedSong[]> {
        try {
            const response = await userApiClient.get("/api/songs/liked");
            console.log("Lấy liked songs thành công:", response.data.length);
            return response.data;
        } catch (error: any) {
            console.error("❌ Lỗi khi tải bài hát đã thích:", error);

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
            console.log("✅ Thích bài hát thành công");
            return response.data;
        } catch (error: any) {
            console.error("❌ Lỗi khi thích bài hát:", error);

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
            console.log("✅ Bỏ thích bài hát thành công");
            return response.data;
        } catch (error: any) {
            console.error("❌ Lỗi khi bỏ thích bài hát:", error);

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

export const artistService = new ArtistService();
