import { playlistService } from "@/services/playlist/playlist.service";
import { SimplifiedTrack } from "@/types/playlist";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    ListRenderItem,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const SPOTIFY_NEW_RELEASES_PLAYLIST_ID = "6jdTMw4K4W55JdRzzrxgei";
const PREVIEW_LIMIT = 6;

function PlaylistCard({ item }: { item: SimplifiedTrack }): React.JSX.Element {
    const ITEM_SIZE = 112;
    const PLAY_BUTTON_SIZE = 35;
    const imageUrl =
        item.imageUrl || "https://via.placeholder.com/160.png?text=No+Image";

    return (
        <TouchableOpacity className="mr-4 w-[112px]">
            <View
                style={{ width: ITEM_SIZE, height: ITEM_SIZE }}
                className="rounded-lg overflow-hidden relative shadow-lg"
            >
                <Image
                    source={{ uri: imageUrl }}
                    className="w-full h-full"
                    resizeMode="cover"
                />

                <View className="absolute bottom-2 left-2">
                    <View
                        style={{
                            width: PLAY_BUTTON_SIZE,
                            height: PLAY_BUTTON_SIZE,
                        }}
                        className="bg-white rounded-full items-center justify-center"
                    >
                        <Text className="text-black text-2xl font-bold ml-[2px]">
                            ▶
                        </Text>
                    </View>
                </View>

                <View className="absolute inset-0 border-white/20 border-[0.5px] rounded-lg" />
            </View>

            <Text
                className="text-white text-base mt-2 text-left"
                numberOfLines={1}
            >
                {item.title}
            </Text>
        </TouchableOpacity>
    );
}

const renderPlaylistItem: ListRenderItem<SimplifiedTrack> = ({ item }) => (
    <PlaylistCard item={item} />
);

export default function NewRealeases() {
    const router = useRouter();
    const [previewData, setPreviewData] = useState<SimplifiedTrack[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchPreview = async () => {
            setIsLoading(true);
            try {
                const result = await playlistService.getPlaylistTracksWithTotal(
                    SPOTIFY_NEW_RELEASES_PLAYLIST_ID,
                    PREVIEW_LIMIT,
                );
                setPreviewData(result.tracks);
            } catch (e) {
                console.error("Failed to fetch new release preview:", e);
                setPreviewData([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchPreview();
    }, []);

    const handleSeeMorePress = () => {
        router.push({
            pathname: `/(tabs)/home/song/list-view` as any,
            params: {
                title: "Bài hát mới ra mắt",
                playlistId: SPOTIFY_NEW_RELEASES_PLAYLIST_ID,
                sourceType: "new-releases",
            },
        });
    };

    return (
        <View className="bg-transparent py-4 dark:bg-transparent pl-2 pt-2">
            <View className="flex-row justify-between items-center mb-4 px-4">
                <Text className="text-gray-200 text-3xl ">
                    Bài hát mới ra mắt
                </Text>
                <TouchableOpacity onPress={handleSeeMorePress}>
                    <Text className="text-gray-400 text-base font-semibold">
                        Xem tất cả
                    </Text>
                </TouchableOpacity>
            </View>

            {isLoading ? (
                <ActivityIndicator
                    size="large"
                    color="#1DB954"
                    className="my-4"
                />
            ) : (
                <FlatList
                    data={previewData}
                    renderItem={renderPlaylistItem}
                    keyExtractor={(item) => item.id}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{
                        paddingHorizontal: 16,
                        paddingBottom: 10,
                    }}
                />
            )}
        </View>
    );
}
