import { IconSymbol } from "@/components/ui/icon-symbol";
import { playlistService } from "@/services/playlist/playlist.service";
import { Playlist } from "@/types/playlist";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Image, Pressable, Text, View } from "react-native";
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
    const [loading, setLoading] = useState(false);

    const coverUri =
        playlist.coverImage ||
        `https://picsum.photos/200/200?random=${playlist._id}`;

    const subtitle =
        type === "my" ? "Playlist • Myself" : "Playlist • Followed";

    const navigate = useCallback(() => {
        router.push({
            pathname: "/(tabs)/library/playlist/[id]",
            params: {
                playlistId: playlist._id,
                albumTitle: playlist.name,
                subtitle,
                image: coverUri,
                type: "backend",
            } as any,
        });
    }, [playlist._id, playlist.name, coverUri, subtitle]);

    const actionHandler = useCallback(
        (label: string, message: string, action: () => Promise<void>) => {
            Alert.alert(label, message, [
                { text: "Hủy", style: "cancel" },
                {
                    text: label,
                    style: "destructive",
                    onPress: async () => {
                        try {
                            setLoading(true);
                            await action();
                        } finally {
                            setLoading(false);
                        }
                    },
                },
            ]);
        },
        [],
    );

    const handleDelete = () =>
        actionHandler(
            "Xóa Playlist",
            `Bạn có chắc muốn xóa "${playlist.name}"?`,
            async () => {
                await playlistService.deletePlaylist(playlist._id);
                onDelete?.();
            },
        );

    const handleUnfollow = () =>
        actionHandler(
            "Bỏ Theo Dõi",
            `Bạn có muốn bỏ theo dõi "${playlist.name}"?`,
            async () => {
                await playlistService.unfollowPlaylist(playlist._id);
                onUnfollow?.();
            },
        );

    return (
        <Animated.View
            entering={FadeInUp.delay(index * 40).springify()}
            className="w-[48%] mb-4"
        >
            <Pressable
                onPress={navigate}
                disabled={loading}
                style={{ opacity: loading ? 0.6 : 1 }}
            >
                <Image
                    source={{ uri: coverUri }}
                    className="w-full aspect-square rounded-xl mb-2"
                    resizeMode="cover"
                />

                {/* Nút delete/unfollow */}
                <View className="absolute top-2 right-2">
                    <Pressable
                        onPress={type === "my" ? handleDelete : handleUnfollow}
                        disabled={loading}
                        className="bg-black/70 rounded-full p-2"
                    >
                        <IconSymbol
                            name={type === "my" ? "trash" : "heart.fill"}
                            size={16}
                            color={
                                loading
                                    ? "#777"
                                    : type === "my"
                                      ? "#ef4444"
                                      : "#1DB954"
                            }
                        />
                    </Pressable>
                </View>
            </Pressable>

            <Text
                numberOfLines={1}
                className="text-white font-semibold text-base"
            >
                {playlist.name}
            </Text>

            <Text className="text-gray-400 text-sm mt-1">{subtitle}</Text>
        </Animated.View>
    );
}
