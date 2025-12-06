import type { LikedSongsContextType, Track } from "@/types/player";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState } from "react";

const LikedSongsContext = createContext<LikedSongsContextType | undefined>(
    undefined,
);

const LIKED_SONGS_KEY = "@liked_songs";

export function LikedSongsProvider({ children }: { children: any }) {
    const [likedSongs, setLikedSongs] = useState<Track[]>([]);

    // Load liked songs from storage
    useEffect(() => {
        loadLikedSongs();
    }, []);

    const loadLikedSongs = async () => {
        try {
            const stored = await AsyncStorage.getItem(LIKED_SONGS_KEY);
            if (stored) {
                setLikedSongs(JSON.parse(stored));
            }
        } catch (error) {
            console.error("Error loading liked songs:", error);
        }
    };

    const saveLikedSongs = async (songs: Track[]) => {
        try {
            await AsyncStorage.setItem(LIKED_SONGS_KEY, JSON.stringify(songs));
        } catch (error) {
            console.error("Error saving liked songs:", error);
        }
    };

    const isLiked = (trackId: string): boolean => {
        return likedSongs.some((track) => track.id === trackId);
    };

    const toggleLike = async (track: Track) => {
        setLikedSongs((prev) => {
            const exists = prev.some((t) => t.id === track.id);
            let newLikedSongs: Track[];

            if (exists) {
                // Unlike: remove from list
                newLikedSongs = prev.filter((t) => t.id !== track.id);
            } else {
                // Like: add to list
                newLikedSongs = [track, ...prev];
            }

            // Save to AsyncStorage
            saveLikedSongs(newLikedSongs);
            return newLikedSongs;
        });
    };

    return (
        <LikedSongsContext.Provider
            value={{
                likedSongs,
                isLiked,
                toggleLike,
            }}
        >
            {children}
        </LikedSongsContext.Provider>
    );
}

export function useLikedSongs() {
    const context = useContext(LikedSongsContext);
    if (!context) {
        throw new Error("useLikedSongs must be used within LikedSongsProvider");
    }
    return context;
}
