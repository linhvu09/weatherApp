import AsyncStorage from "@react-native-async-storage/async-storage";
import { authService } from "../auth/auth.service";
import { searchSpotify } from "../search/search";

export interface ArtistPlaylistData {
    id: string;
    playlistId: string;
    title: string;
    imageUrl: string;
    artistId: string;
    artistName: string;
}

const getArtistPlaylistsKey = async (): Promise<string> => {
    const userId = await authService.getCurrentUserId();
    return `artistPlaylists_${userId}`;
};

type PlaylistChangeListener = () => void;
const listeners: PlaylistChangeListener[] = [];

class ArtistPlaylistsService {
    addChangeListener(listener: PlaylistChangeListener): () => void {
        listeners.push(listener);
        return () => {
            const index = listeners.indexOf(listener);
            if (index > -1) {
                listeners.splice(index, 1);
            }
        };
    }

    private notifyListeners(): void {
        listeners.forEach((listener) => listener());
    }

    async getAllArtistPlaylists(): Promise<ArtistPlaylistData[]> {
        try {
            const key = await getArtistPlaylistsKey();
            const data = await AsyncStorage.getItem(key);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error("Error getting artist playlists:", error);
            return [];
        }
    }

    async getPlaylistsByArtist(
        artistId: string,
    ): Promise<ArtistPlaylistData[]> {
        try {
            const allPlaylists = await this.getAllArtistPlaylists();
            return allPlaylists.filter((p) => p.artistId === artistId);
        } catch (error) {
            console.error("Error getting playlists by artist:", error);
            return [];
        }
    }

    async addPlaylistsForArtist(
        artistId: string,
        artistName: string,
    ): Promise<void> {
        try {
            console.log(`Đang tìm playlists cho ca sĩ: ${artistName}`);

            const searchResult = await searchSpotify({
                q: artistName,
                type: "playlist",
                limit: 20,
                market: "VN",
            });

            if (!searchResult?.playlists?.items) {
                console.log("Không tìm thấy playlists nào");
                return;
            }

            const filteredPlaylists = searchResult.playlists.items
                .filter((playlist: any) => {
                    if (!playlist || !playlist.name) return false;
                    const playlistNameLower = playlist.name.toLowerCase();
                    const artistNameLower = artistName.toLowerCase();
                    const containsArtistName =
                        playlistNameLower.includes(artistNameLower);

                    const isNotSpotify =
                        playlist.owner?.display_name?.toLowerCase() !==
                        "spotify";

                    return containsArtistName && isNotSpotify;
                })
                .slice(0, 2);

            if (filteredPlaylists.length === 0) {
                console.log(
                    `Không tìm thấy playlist phù hợp cho ${artistName}`,
                );
                return;
            }

            const currentPlaylists = await this.getAllArtistPlaylists();

            const newPlaylists: ArtistPlaylistData[] = filteredPlaylists.map(
                (playlist: any, index: number) => ({
                    id: `${artistId}_${playlist.id}_${index}`,
                    playlistId: playlist.id,
                    title: playlist.name,
                    imageUrl:
                        playlist.images?.[0]?.url ||
                        "https://via.placeholder.com/200",
                    artistId: artistId,
                    artistName: artistName,
                }),
            );

            const otherPlaylists = currentPlaylists.filter(
                (p) => p.artistId !== artistId,
            );

            const updatedPlaylists = [...otherPlaylists, ...newPlaylists];

            const key = await getArtistPlaylistsKey();
            await AsyncStorage.setItem(key, JSON.stringify(updatedPlaylists));

            this.notifyListeners();

            console.log(
                `Đã thêm ${newPlaylists.length} playlists cho ${artistName}`,
            );
        } catch (error) {
            console.error("Error adding playlists for artist:", error);
        }
    }

    async removePlaylistsForArtist(artistId: string): Promise<void> {
        try {
            const currentPlaylists = await this.getAllArtistPlaylists();
            const updatedPlaylists = currentPlaylists.filter(
                (p) => p.artistId !== artistId,
            );

            const key = await getArtistPlaylistsKey();
            await AsyncStorage.setItem(key, JSON.stringify(updatedPlaylists));

            this.notifyListeners();

            console.log(`Đã xóa playlists của ca sĩ ${artistId}`);
        } catch (error) {
            console.error("Error removing playlists for artist:", error);
        }
    }

    async clearAllPlaylists(): Promise<void> {
        try {
            const key = await getArtistPlaylistsKey();
            await AsyncStorage.removeItem(key);

            this.notifyListeners();
        } catch (error) {
            console.error("Error clearing all playlists:", error);
        }
    }

    async getPlaylistsCount(): Promise<number> {
        try {
            const playlists = await this.getAllArtistPlaylists();
            return playlists.length;
        } catch (error) {
            console.error("Error getting playlists count:", error);
            return 0;
        }
    }
}

export const artistPlaylistsService = new ArtistPlaylistsService();
