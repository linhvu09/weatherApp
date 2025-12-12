import { RecentlyPlayedItem } from "@/app/(tabs)/library/layout/recently-played-item";
import { trackService } from "@/services/track/track.service";
import type { Song } from "@/types/library";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ITEMS_PER_PAGE = 15;

export default function RecentlyPlayedScreen() {
    const router = useRouter();
    const [songs, setSongs] = useState<Song[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    const loadSongs = useCallback(async (pageNum: number) => {
        try {
            if (pageNum === 1) setLoading(true);
            else setLoadingMore(true);

            const allTracks = await trackService.getRecentlyPlayed(999);
            const start = (pageNum - 1) * ITEMS_PER_PAGE;
            const end = start + ITEMS_PER_PAGE;
            const paginated = allTracks.slice(start, end);

            if (paginated.length === 0) {
                setHasMore(false);
                return;
            }

            const formatted: Song[] = paginated.map((item) => ({
                id: item.track._id,
                title: item.track.name,
                artist: item.track.artists.join(", "),
                coverUrl:
                    item.track.album?.images?.[0]?.url ||
                    "https://picsum.photos/200/200",
                duration: 180,
            }));

            if (pageNum === 1) {
                setSongs(formatted);
            } else {
                setSongs((prev) => [...prev, ...formatted]);
            }

            setHasMore(end < allTracks.length);
        } catch (error) {
            console.error("Error loading recently played:", error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, []);

    useEffect(() => {
        loadSongs(1);
    }, [loadSongs]);

    const handleLoadMore = () => {
        if (!loadingMore && hasMore) {
            const nextPage = page + 1;
            setPage(nextPage);
            loadSongs(nextPage);
        }
    };

    const renderItem = useCallback(
        ({ item }: { item: Song }) => (
            <RecentlyPlayedItem
                song={item}
                onPress={() => {}}
                onMorePress={() => {}}
            />
        ),
        [],
    );

    const renderFooter = () => {
        if (!loadingMore) return null;
        return (
            <View className="py-6">
                <ActivityIndicator size="small" color="#1DB954" />
            </View>
        );
    };

    const renderEmpty = () => (
        <View className="flex-1 items-center justify-center py-20">
            <Ionicons name="musical-notes-outline" size={64} color="#666" />
            <Text className="text-gray-500 mt-4 text-base">
                Chưa có bài hát nào
            </Text>
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-[#080808]" edges={["top"]}>
            {/* Header */}
            <View className="flex-row items-center px-4 py-3 border-b border-neutral-800">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="mr-4"
                >
                    <Ionicons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <Text className="text-white text-xl font-bold flex-1">
                    Đã nghe gần đây
                </Text>
            </View>

            {/* Content */}
            {loading ? (
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#1DB954" />
                </View>
            ) : (
                <FlatList
                    data={songs}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={renderFooter}
                    ListEmptyComponent={renderEmpty}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 100 }}
                />
            )}
        </SafeAreaView>
    );
}
