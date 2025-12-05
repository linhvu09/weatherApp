import { useState, useEffect } from "react";
import { Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { followingService } from "@/services/following";

interface FollowButtonProps {
    artistId: string;
    artistName: string;
    artistImage?: string;
    isFollowing?: boolean;
    onFollowChange?: (isFollowing: boolean) => void;
}

export default function FollowButton({
    artistId,
    artistName,
    artistImage,
    isFollowing = false,
    onFollowChange,
}: FollowButtonProps) {
    const [following, setFollowing] = useState(isFollowing);
    const [loading, setLoading] = useState(false);

    // Kiểm tra trạng thái follow khi component mount
    useEffect(() => {
        checkFollowStatus();
    }, [artistId]);

    const checkFollowStatus = async () => {
        try {
            const status = await followingService.isFollowing(artistId);
            setFollowing(status);
        } catch (error) {
            console.error("Error checking follow status:", error);
        }
    };

    const handleToggleFollow = async (e?: any) => {
        if (e) {
            e.stopPropagation();
        }

        try {
            setLoading(true);

            const newStatus = await followingService.toggleFollow({
                id: artistId,
                name: artistName,
                imageUrl: artistImage,
            });

            setFollowing(newStatus);
            onFollowChange?.(newStatus);

            console.log(
                newStatus
                    ? `Đã theo dõi ${artistName}`
                    : `Đã bỏ theo dõi ${artistName}`,
            );
        } catch (error) {
            console.error("Error toggling follow:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <TouchableOpacity
                className="border border-gray-500 px-4 py-1.5 rounded-full min-w-[80px] items-center justify-center"
                disabled
            >
                <ActivityIndicator size="small" color="#fff" />
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity
            className={`px-6 py-2.5 rounded-full items-center justify-center ${
                following ? "border border-gray-500" : "bg-white"
            }`}
            onPress={handleToggleFollow}
        >
            <Text
                className={`text-sm font-medium text-center ${
                    following ? "text-white" : "text-black"
                }`}
            >
                {following ? "Đang theo dõi" : "Theo dõi"}
            </Text>
        </TouchableOpacity>
    );
}
