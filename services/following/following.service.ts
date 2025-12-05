import AsyncStorage from "@react-native-async-storage/async-storage";

const FOLLOWING_ARTISTS_KEY = "@following_artists";

export interface FollowingArtist {
    id: string;
    name: string;
    imageUrl: string;
    followedAt: string;
}

class FollowingService {
    // Lấy danh sách nghệ sĩ đã theo dõi
    async getFollowingArtists(): Promise<FollowingArtist[]> {
        try {
            const data = await AsyncStorage.getItem(FOLLOWING_ARTISTS_KEY);
            if (data) {
                return JSON.parse(data);
            }
            return [];
        } catch (error) {
            console.error("Error getting following artists:", error);
            return [];
        }
    }

    // Lấy số lượng nghệ sĩ đã theo dõi
    async getFollowingCount(): Promise<number> {
        try {
            const artists = await this.getFollowingArtists();
            return artists.length;
        } catch (error) {
            console.error("Error getting following count:", error);
            return 0;
        }
    }

    // Kiểm tra có đang theo dõi nghệ sĩ không
    async isFollowing(artistId: string): Promise<boolean> {
        try {
            const artists = await this.getFollowingArtists();
            return artists.some((artist) => artist.id === artistId);
        } catch (error) {
            console.error("Error checking following status:", error);
            return false;
        }
    }

    // Theo dõi nghệ sĩ
    async followArtist(artist: {
        id: string;
        name: string;
        imageUrl?: string;
    }): Promise<void> {
        try {
            const artists = await this.getFollowingArtists();

            // Kiểm tra đã theo dõi chưa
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
            await AsyncStorage.setItem(
                FOLLOWING_ARTISTS_KEY,
                JSON.stringify(updatedArtists),
            );
        } catch (error) {
            console.error("Error following artist:", error);
            throw error;
        }
    }

    // Bỏ theo dõi nghệ sĩ
    async unfollowArtist(artistId: string): Promise<void> {
        try {
            const artists = await this.getFollowingArtists();
            const updatedArtists = artists.filter((a) => a.id !== artistId);
            await AsyncStorage.setItem(
                FOLLOWING_ARTISTS_KEY,
                JSON.stringify(updatedArtists),
            );
        } catch (error) {
            console.error("Error unfollowing artist:", error);
            throw error;
        }
    }

    // Toggle theo dõi (follow/unfollow)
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
}

export const followingService = new FollowingService();
