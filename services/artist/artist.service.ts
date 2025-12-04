import type {
    GetArtistAlbumsParams,
    GetArtistAlbumsResponse,
} from "@/types/artist";
import { apiClient } from "../api-client";
import { userApiClient } from "../api-user-be";

interface FollowedArtist {
    _id: string;
    id: string; // Spotify Artist ID
    external_urls: {
        spotify: string;
    };
}

class ArtistService {
    /**
     * Get top Vietnamese artists
     */
    async getTopArtists(limit: number = 10): Promise<any[]> {
        try {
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

    /**
     * Get several artists by IDs from Spotify
     */
    async getSeveralArtists(artistIds: string[]): Promise<any[]> {
        if (!artistIds || artistIds.length === 0) {
            return [];
        }

        // Spotify API giới hạn tối đa 50 IDs một lần
        if (artistIds.length > 50) {
            throw new Error("Tối đa 50 artist IDs một lần");
        }

        try {
            const response = await apiClient.get("/artists", {
                params: {
                    ids: artistIds.join(","),
                },
            });

            // Filter out null artists (if any ID is invalid)
            return (response.data.artists || []).filter(
                (artist: any) => artist !== null,
            );
        } catch (error: any) {
            console.error("Lỗi khi tải thông tin nghệ sĩ:", error);
            throw new Error(
                error.response?.data?.message ||
                    "Không thể tải thông tin nghệ sĩ",
            );
        }
    }

    /**
     * Get user's followed artists with full details from Spotify
     */
    async getFollowedArtists(): Promise<any[]> {
        try {
            // Lấy danh sách artistId từ DB
            const response = await userApiClient.get("/api/artists/followed");
            const followedArtists: FollowedArtist[] = response.data.data || [];

            if (followedArtists.length === 0) {
                return [];
            }

            // Lấy Spotify IDs
            const artistIds = followedArtists.map((a) => a.id);

            // Chia thành chunks 50 IDs (giới hạn của Spotify API)
            const chunks: string[][] = [];
            for (let i = 0; i < artistIds.length; i += 50) {
                chunks.push(artistIds.slice(i, i + 50));
            }

            // Gọi getSeveralArtists cho từng chunk
            const artistDetailsPromises = chunks.map((chunk) =>
                this.getSeveralArtists(chunk),
            );

            const results = await Promise.all(artistDetailsPromises);

            // Merge tất cả artists
            return results.flat();
        } catch (error: any) {
            console.error("Lỗi khi tải danh sách nghệ sĩ đã theo dõi:", error);
            throw new Error(
                error.response?.data?.message ||
                    "Không thể tải danh sách nghệ sĩ đã theo dõi",
            );
        }
    }

    /**
     * Follow an artist
     */
    async followArtist(artistId: string): Promise<void> {
        if (!artistId || artistId.trim().length === 0) {
            throw new Error("ID nghệ sĩ không được để trống");
        }

        try {
            await userApiClient.post(`/api/artists/${artistId}/follow`);
        } catch (error: any) {
            if (error.response?.status === 404) {
                throw new Error("Không tìm thấy người dùng");
            }
            if (error.response?.status === 400) {
                throw new Error("Bạn đã theo dõi nghệ sĩ này rồi");
            }
            console.error("Lỗi khi theo dõi nghệ sĩ:", error);
            throw new Error(
                error.response?.data?.message || "Không thể theo dõi nghệ sĩ",
            );
        }
    }

    /**
     * Unfollow an artist
     */
    async unfollowArtist(artistId: string): Promise<void> {
        if (!artistId || artistId.trim().length === 0) {
            throw new Error("ID nghệ sĩ không được để trống");
        }

        try {
            await userApiClient.delete(`/api/artists/${artistId}/unfollow`);
        } catch (error: any) {
            if (error.response?.status === 404) {
                throw new Error("Không tìm thấy nghệ sĩ hoặc người dùng");
            }
            console.error("Lỗi khi bỏ theo dõi nghệ sĩ:", error);
            throw new Error(
                error.response?.data?.message ||
                    "Không thể bỏ theo dõi nghệ sĩ",
            );
        }
    }

    /**
     * Check if user is following an artist
     */
    async isFollowing(artistId: string): Promise<boolean> {
        if (!artistId || artistId.trim().length === 0) {
            return false;
        }

        try {
            const response = await userApiClient.get("/api/artists/followed");
            const followedArtists: FollowedArtist[] = response.data.data || [];
            return followedArtists.some((a) => a.id === artistId);
        } catch (error) {
            console.error("Lỗi khi kiểm tra trạng thái theo dõi:", error);
            return false;
        }
    }

    async getArtistAlbums(
        params: GetArtistAlbumsParams,
    ): Promise<GetArtistAlbumsResponse> {
        if (!params.id || params.id.trim().length === 0) {
            throw new Error("ID nghệ sĩ không được để trống");
        }

        if (params.limit !== undefined) {
            if (params.limit < 1 || params.limit > 50) {
                throw new Error("Limit phải từ 1 đến 50");
            }
        }

        if (params.offset !== undefined && params.offset < 0) {
            throw new Error("Offset không được âm");
        }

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
}

export const artistService = new ArtistService();
