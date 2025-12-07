import AsyncStorage from "@react-native-async-storage/async-storage";
import { authService } from "../auth/auth.service";
import { artistPlaylistsService } from "./artist-playlists.service";

export interface FollowingArtist {
    id: string;
    name: string;
    imageUrl: string;
    followedAt: string;
}

const getFollowingArtistsKey = async (): Promise<string> => {
    const userId = await authService.getCurrentUserId();
    return `followingArtists_${userId}`;
};

class FollowingService {
    async getFollowingArtists(): Promise<FollowingArtist[]> {
        try {
            const key = await getFollowingArtistsKey();
            const data = await AsyncStorage.getItem(key);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error("Error getting following artists:", error);
            return [];
        }
    }

    async getFollowingCount(): Promise<number> {
        try {
            const artists = await this.getFollowingArtists();
            return artists.length;
        } catch (error) {
            console.error("Error getting following count:", error);
            return 0;
        }
    }

    async isFollowing(artistId: string): Promise<boolean> {
        try {
            const artists = await this.getFollowingArtists();
            return artists.some((artist) => artist.id === artistId);
        } catch (error) {
            console.error("Error checking following status:", error);
            return false;
        }
    }

    async followArtist(artist: {
        id: string;
        name: string;
        imageUrl?: string;
    }): Promise<void> {
        try {
            const artists = await this.getFollowingArtists();

            if (artists.some((a) => a.id === artist.id)) {
                return;
            }

            const newArtist: FollowingArtist = {
                id: artist.id,
                name: artist.name,
                imageUrl: artist.imageUrl || "https://via.placeholder.com/200",
                followedAt: new Date().toISOString(),
            };

            const updatedArtists = [newArtist, ...artists];
            const key = await getFollowingArtistsKey();
            await AsyncStorage.setItem(key, JSON.stringify(updatedArtists));

            await artistPlaylistsService.addPlaylistsForArtist(
                artist.id,
                artist.name,
            );
        } catch (error) {
            console.error("Error following artist:", error);
            throw error;
        }
    }

    async unfollowArtist(artistId: string): Promise<void> {
        try {
            const artists = await this.getFollowingArtists();
            const updatedArtists = artists.filter((a) => a.id !== artistId);
            const key = await getFollowingArtistsKey();
            await AsyncStorage.setItem(key, JSON.stringify(updatedArtists));

            await artistPlaylistsService.removePlaylistsForArtist(artistId);
        } catch (error) {
            console.error("Error unfollowing artist:", error);
            throw error;
        }
    }

    async toggleFollow(artist: {
        id: string;
        name: string;
        imageUrl?: string;
    }): Promise<boolean> {
        try {
            const isFollowing = await this.isFollowing(artist.id);

            if (isFollowing) {
                await this.unfollowArtist(artist.id);
                return false;
            } else {
                await this.followArtist(artist);
                return true;
            }
        } catch (error) {
            console.error("Error toggling follow:", error);
            throw error;
        }
    }

    async clearAllFollowingArtists(): Promise<void> {
        try {
            const key = await getFollowingArtistsKey();
            await AsyncStorage.removeItem(key);

            await artistPlaylistsService.clearAllPlaylists();
        } catch (error) {
            console.error("Error clearing following artists:", error);
        }
    }
}

export const followingService = new FollowingService();
