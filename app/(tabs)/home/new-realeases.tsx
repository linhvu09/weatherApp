import { playlistService } from "@/services/playlist/playlist.service";
import { SimplifiedTrack } from "@/types/playlist";
import { Ionicons } from "@expo/vector-icons";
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
const TRACK_CARD_HEIGHT = 75;
const FLOATING_CARD_BG = "#2A2A2A";

function TrackPillCard({ item }: { item: SimplifiedTrack }): React.JSX.Element {
    const imageUrl =
        item.imageUrl || "https://via.placeholder.com/160.png?text=No+Image";
    const artistName = item.artistName || "Unknown Artist";
    const title = item.title || "Unknown Title";

    return (
        <TouchableOpacity
            style={{
                height: TRACK_CARD_HEIGHT,
                backgroundColor: FLOATING_CARD_BG,
            }}
            className="flex-row items-center p-3 mx-5 mb-4 rounded-xl shadow-2xl shadow-black/80 border border-white/5"
            activeOpacity={0.8}
        >
            <View
                style={{
                    width: TRACK_CARD_HEIGHT - 20,
                    height: TRACK_CARD_HEIGHT - 20,
                }}
                className="rounded-lg overflow-hidden border border-gray-600"
            >
                <Image
                    source={{ uri: imageUrl }}
                    className="w-full h-full"
                    resizeMode="cover"
                />
            </View>

            <View className="flex-1 ml-4 justify-center py-1">
                <Text
                    className="text-white text-base font-bold tracking-tight"
                    numberOfLines={1}
                >
                    {title}
                </Text>
                <Text
                    className="text-gray-400 text-sm font-medium mt-1"
                    numberOfLines={1}
                >
                    {artistName}
                </Text>
            </View>

            <View className="ml-3 mr-1 p-2 bg-gray-600 rounded-full shadow-lg shadow-black/60">
                <Ionicons name="play" size={18} color="#FFF" />
            </View>
        </TouchableOpacity>
    );
}

const renderTrackPill: ListRenderItem<SimplifiedTrack> = ({ item }) => (
    <TrackPillCard item={item} />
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
                );
                setPreviewData(result.tracks.slice(0, 5));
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
                title: "Bai hat moi ra mat",
                playlistId: SPOTIFY_NEW_RELEASES_PLAYLIST_ID,
                sourceType: "new-releases",
            },
        });
    };

    return (
        <View className="bg-transparent pb-6 pt-4">
            <View className="flex-row justify-between items-end mb-6 px-5">
                <Text className="text-white text-4xl font-extrabold tracking-tight">
                    Bài hát mới ra mắt
                </Text>

                <TouchableOpacity
                    onPress={handleSeeMorePress}
                    activeOpacity={0.6}
                >
                    <Text className="text-gray-600 text-base font-normal">
                        Xem tất cả
                    </Text>
                </TouchableOpacity>
            </View>

            {isLoading ? (
                <ActivityIndicator
                    size="large"
                    color="#AAA"
                    className="my-10"
                />
            ) : (
                <FlatList
                    data={previewData}
                    renderItem={renderTrackPill}
                    keyExtractor={(item) => item.id}
                    showsVerticalScrollIndicator={false}
                    scrollEnabled={false}
                    contentContainerStyle={{
                        paddingBottom: 10,
                    }}
                />
            )}
        </View>
    );
}
