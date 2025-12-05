import { IconSymbol } from "@/components/ui/icon-symbol";
import { playlistService } from "@/services/playlist/playlist.service";
import { Playlist } from "@/types/playlist";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Image, Text, TouchableOpacity, View } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";

interface PlaylistCardProps {
    playlist: Playlist;
    type: "my" | "followed";
    index: number;
    onDelete?: () => void;
    onUnfollow?: () => void;
}

export function PlaylistCard({
    playlist,
    type,
    index,
    onDelete,
    onUnfollow,
}: PlaylistCardProps) {
    const router = useRouter();
    const [isProcessing, setIsProcessing] = useState(false);

    const handlePress = () => {
        router.push({
            pathname: "/(tabs)/library/playlist/[id]",
            params: {
                playlistId: playlist._id,
                albumTitle: playlist.name,
                subtitle:
                    type === "my" ? "Playlist • Myself" : "Playlist • Followed",
                image:
                    playlist.coverImage ||
                    `https://picsum.photos/300/300?random=${playlist._id}`,
                type: "backend",
            } as any,
        });
    };

    const handleDelete = () => {
        Alert.alert(
            "Xóa Playlist",
            `Bạn có chắc muốn xóa "${playlist.name}"? Hành động này không thể hoàn tác.`,
            [
                {
                    text: "Hủy",
                    style: "cancel",
                },
                {
                    text: "Xóa",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            setIsProcessing(true);
                            await playlistService.deletePlaylist(playlist._id);
                            onDelete?.();
                        } catch (error) {
                            console.error("Error deleting playlist:", error);
                            Alert.alert("Lỗi", "Không thể xóa playlist");
                        } finally {
                            setIsProcessing(false);
                        }
                    },
                },
            ],
        );
    };

    const handleUnfollow = () => {
        Alert.alert(
            "Bỏ Theo Dõi",
            `Bạn có muốn bỏ theo dõi "${playlist.name}"?`,
            [
                {
                    text: "Hủy",
                    style: "cancel",
                },
                {
                    text: "Bỏ Theo Dõi",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            setIsProcessing(true);
                            await playlistService.unfollowPlaylist(
                                playlist._id,
                            );
                            onUnfollow?.();
                        } catch (error) {
                            console.error("Error unfollowing playlist:", error);
                            Alert.alert(
                                "Lỗi",
                                "Không thể bỏ theo dõi playlist",
                            );
                        } finally {
                            setIsProcessing(false);
                        }
                    },
                },
            ],
        );
    };

    return (
        <Animated.View
            entering={FadeInUp.delay(index * 50)
                .springify()
                .damping(15)
                .stiffness(100)}
            className="w-[48%] mb-4"
        >
            <View className="relative">
                <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={handlePress}
                    disabled={isProcessing}
                >
                    <Image
                        source={{
                            uri:
                                playlist.coverImage ||
                                `https://picsum.photos/200/200?random=${playlist._id}`,
                        }}
                        className="w-full aspect-square rounded-lg mb-2"
                        resizeMode="cover"
                    />

                    {/* Action Button Overlay */}
                    <View className="absolute top-2 right-2">
                        {type === "my" ? (
                            // Delete button for own playlists
                            <TouchableOpacity
                                onPress={handleDelete}
                                disabled={isProcessing}
                                className="bg-black/70 rounded-full p-2"
                                activeOpacity={0.7}
                            >
                                <IconSymbol
                                    name="trash"
                                    size={16}
                                    color={isProcessing ? "#666" : "#ef4444"}
                                />
                            </TouchableOpacity>
                        ) : (
                            // Unfollow button for followed playlists
                            <TouchableOpacity
                                onPress={handleUnfollow}
                                disabled={isProcessing}
                                className="bg-black/70 rounded-full p-2"
                                activeOpacity={0.7}
                            >
                                <IconSymbol
                                    name="heart.fill"
                                    size={16}
                                    color={isProcessing ? "#666" : "#1DB954"}
                                />
                            </TouchableOpacity>
                        )}
                    </View>
                </TouchableOpacity>

                <Text
                    className="text-white font-semibold text-base"
                    numberOfLines={1}
                >
                    {playlist.name}
                </Text>
                <Text className="text-gray-400 text-sm mt-1">
                    {type === "my"
                        ? "Playlist • Myself"
                        : "Playlist • Followed"}
                </Text>
            </View>
        </Animated.View>
    );
}
