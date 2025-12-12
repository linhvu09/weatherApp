import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Image, Text, TouchableOpacity, View } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";

interface PlaylistListItemProps {
    playlist: any;
    index: number;
    onMorePress: (playlist: any) => void;
}

export const PlaylistListItem = ({
    playlist,
    index,
    onMorePress,
}: PlaylistListItemProps) => {
    const router = useRouter();

    const handlePress = () => {
        const playlistId = playlist._id || playlist.id;

        if (!playlistId) {
            console.error("Playlist ID not found:", playlist);
            return;
        }

        const coverUri =
            playlist.coverImage ||
            `https://picsum.photos/200/200?random=${playlistId}`;
        const subtitle = playlist.owner?.username || "Playlist";

        router.push({
            pathname: "/(tabs)/library/playlist/[id]",
            params: {
                playlistId: playlistId,
                albumTitle: playlist.name,
                subtitle,
                image: coverUri,
                type: "backend",
            } as any,
        });
    };

    return (
        <Animated.View
            entering={FadeInUp.delay(index * 30)
                .duration(300)
                .springify()}
        >
            <TouchableOpacity
                onPress={handlePress}
                className="flex-row items-center px-5 py-3 active:bg-neutral-900/50"
                activeOpacity={0.7}
            >
                <View className="w-16 h-16 bg-neutral-800 rounded-lg mr-4 overflow-hidden shadow-lg">
                    {playlist.coverImage ? (
                        <Image
                            source={{ uri: playlist.coverImage }}
                            className="w-full h-full"
                            resizeMode="cover"
                        />
                    ) : (
                        <View className="w-full h-full items-center justify-center">
                            <Ionicons
                                name="musical-notes"
                                size={28}
                                color="#1DB954"
                            />
                        </View>
                    )}
                </View>
                <View className="flex-1 mr-2">
                    <Text
                        className="text-white font-semibold text-base mb-1"
                        numberOfLines={1}
                    >
                        {playlist.name}
                    </Text>
                    <Text className="text-gray-400 text-sm" numberOfLines={1}>
                        {playlist.owner?.username || "Playlist"}
                    </Text>
                </View>
                <TouchableOpacity
                    className="p-2"
                    onPress={(e) => {
                        e.stopPropagation();
                        onMorePress(playlist);
                    }}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <Ionicons name="ellipsis-vertical" size={20} color="#fff" />
                </TouchableOpacity>
            </TouchableOpacity>
        </Animated.View>
    );
};
