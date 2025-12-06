import type {
    GetArtistAlbumsParams,
    GetArtistAlbumsResponse,
} from "@/types/artist";
import { apiClient } from "../api-client";
import { userApiClient } from "../api-user-be";

interface FollowedArtist {
    _id: string;
    id: string;
    external_urls: {
        spotify: string;
    };
}

class ArtistService {
    async getTopArtists(limit: number = 10): Promise<any[]> {
        try {
            const response = await apiClient.get("/search", {
                params: {
                    q: "vietnam",
                    type: "artist",
                    limit,
                    market: "VN",
                },
            });
            return response.data.artists?.items || [];
        } catch (error) {
            console.error("Lỗi:", error);
            return [];
        }
    }

    async getSeveralArtists(artistIds: string[]): Promise<any[]> {
        if (!artistIds || artistIds.length === 0) return [];
        if (artistIds.length > 50) return [];

        try {
            const response = await apiClient.get("/artists", {
                params: { ids: artistIds.join(",") },
            });
            return (response.data.artists || []).filter((a: any) => a !== null);
        } catch (error: any) {
            console.error("Lỗi:", error);
            return [];
        }
    }

    async getFollowedArtists(): Promise<any[]> {
        try {
            const response = await userApiClient.get("/api/artists/followed");
            const followedArtists: FollowedArtist[] = response.data.data || [];

            if (followedArtists.length === 0) return [];

            const artistIds = followedArtists.map((a) => a.id);
            const chunks: string[][] = [];

            for (let i = 0; i < artistIds.length; i += 50) {
                chunks.push(artistIds.slice(i, i + 50));
            }

            const promises = chunks.map((chunk) =>
                this.getSeveralArtists(chunk),
            );
            const results = await Promise.all(promises);

            return results.flat();
        } catch (error) {
            console.error("Lỗi:", error);
            return [];
        }
    }

    async followArtist(artistId: string): Promise<void> {
        if (!artistId?.trim()) return;

        try {
            await userApiClient.post(`/api/artists/${artistId}/follow`);
        } catch (error) {
            console.error("Lỗi:", error);
        }
    }

    async unfollowArtist(artistId: string): Promise<void> {
        if (!artistId?.trim()) return;

        try {
            await userApiClient.delete(`/api/artists/${artistId}/unfollow`);
        } catch (error) {
            console.error("Lỗi:", error);
        }
    }

    async isFollowing(artistId: string): Promise<boolean> {
        if (!artistId?.trim()) return false;

        try {
            const response = await userApiClient.get("/api/artists/followed");
            const followedArtists: FollowedArtist[] = response.data.data || [];
            return followedArtists.some((a) => a.id === artistId);
        } catch (error) {
            console.error("Lỗi:", error);
            return false;
        }
    }

    async getArtistAlbums(
        params: GetArtistAlbumsParams,
    ): Promise<GetArtistAlbumsResponse | null> {
        if (!params.id?.trim()) return null;

        if (params.limit !== undefined) {
            if (params.limit < 1 || params.limit > 50) return null;
        }

        if (params.offset !== undefined && params.offset < 0) return null;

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
            if (invalidGroups.length > 0) return null;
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
            console.error("Lỗi:", error);
            return null;
        }
    }
}

export const artistService = new ArtistService();
