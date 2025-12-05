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
    setCounts: (counts: LibraryCounts) => void;
    setLoading: (loading: boolean) => void;
}

export const useLibraryStore = create<LibraryStore>((set) => ({
    counts: {
        likedSongs: 0,
        downloads: 0,
        playlists: 0,
        artists: 0,
    },
    loading: false,
    setCounts: (counts) => set({ counts }),
    setLoading: (loading) => set({ loading }),
}));
