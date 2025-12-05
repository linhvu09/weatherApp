import { followingService } from "@/services/following";
import { playlistService } from "@/services/playlist";
import { trackService } from "@/services/track";
import { create } from "zustand";

interface LibraryCounts {
    likedSongs: number;
    downloads: number;
    playlists: number;
    artists: number;
}

interface LibraryStore {
    counts: LibraryCounts;
    loading: boolean;
    lastLoadTime: number | null;
    setCounts: (counts: LibraryCounts) => void;
    setLoading: (loading: boolean) => void;
    reloadCounts: () => Promise<void>;
}

const CACHE_DURATION = 5 * 60 * 1000;

export const useLibraryStore = create<LibraryStore>((set, get) => ({
    counts: {
        likedSongs: 0,
        downloads: 0,
        playlists: 0,
        artists: 0,
    },
    loading: false,
    lastLoadTime: null,

    setCounts: (counts) => set({ counts }),
    setLoading: (loading) => set({ loading }),

    reloadCounts: async () => {
        const { lastLoadTime, loading } = get();

        if (loading) return;

        if (lastLoadTime && Date.now() - lastLoadTime < CACHE_DURATION) {
            return;
        }

        set({ loading: true });

        try {
            const [artists, followedPlaylists, userPlaylists, likedSongsCount] =
                await Promise.all([
                    followingService.getFollowingArtists(),
                    playlistService.getLocalFollowedPlaylists(),
                    playlistService.getUserPlaylists(),
                    trackService.getLikedSongsCount(),
                ]);

            set({
                counts: {
                    likedSongs: likedSongsCount,
                    downloads: 0,
                    playlists:
                        (followedPlaylists?.length ?? 0) +
                        (userPlaylists?.length ?? 0),
                    artists: artists?.length ?? 0,
                },
                lastLoadTime: Date.now(),
            });
        } catch (error: any) {
            console.error("LibraryStore reloadCounts error:", error);

            if (error?.response?.status === 429) {
                set({ lastLoadTime: Date.now() });
            }
        } finally {
            set({ loading: false });
        }
    },
}));
