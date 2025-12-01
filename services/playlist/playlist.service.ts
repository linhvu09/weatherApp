import {
    PlaylistTrackItem,
    SimplifiedTrack,
    SpotifyPlaylist,
} from "@/types/playlist";
import { apiClient } from "../api-client";

interface PlaylistTracksResponse {
    tracks: SimplifiedTrack[];
    total: number;
    totalDuration: number;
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
}

export const playlistService = new PlaylistService();
