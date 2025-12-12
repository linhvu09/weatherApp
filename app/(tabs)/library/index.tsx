import { LibraryCard } from "@/app/(tabs)/library/layout/library-card";
import { LibraryHeader } from "@/app/(tabs)/library/layout/library-header";
import { RecentlyPlayedItem } from "@/app/(tabs)/library/layout/recently-played-item";
import { trackService } from "@/services/track/track.service";
import { useLibraryStore } from "@/stores/library.store";
import type { Song } from "@/types/library";
import { APP_EVENTS, appEvents } from "@/utils/events";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const MOCK_RECENTLY_PLAYED: Song[] = [
    {
        id: "1",
        title: "Inside Out",
        artist: "The Chainsmokers, Charlee",
        coverUrl: "https://picsum.photos/200/200?random=1",
        duration: 180,
    },
    {
        id: "2",
        title: "Young",
        artist: "The Chainsmokers",
        coverUrl: "https://picsum.photos/200/200?random=2",
        duration: 200,
    },
    {
        id: "3",
        title: "Beach House",
        artist: "The Chainsmokers - Sick",
        coverUrl: "https://picsum.photos/200/200?random=3",
        duration: 190,
    },
    {
        id: "4",
        title: "Kills You Slowly",
        artist: "The Chainsmokers - World",
        coverUrl: "https://picsum.photos/200/200?random=4",
        duration: 210,
    },
];

export default function LibraryScreen() {
    const router = useRouter();
    const { counts, loading, reloadCounts } = useLibraryStore();
    const [recentlyPlayed, setRecentlyPlayed] = useState<Song[]>([]);
    const [loadingRecent, setLoadingRecent] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const LIBRARY_CATEGORIES = [
        {
            id: "1",
            title: "Bài hát đã thích",
            count: counts.likedSongs || 0,
            icon: "heart.fill",
            route: "/library/liked-songs",
            unit: "bài hát",
        },
        {
            id: "2",
            title: "Đã tải xuống",
            count: counts.downloads || 0,
            icon: "arrow.down.circle.fill",
            route: "/library/downloads",
            unit: "bài hát",
        },
        {
            id: "3",
            title: "Danh sách phát",
            count: counts.playlists || 0,
            icon: "music.note.list",
            route: "/library/playlists",
            unit: "danh sách",
        },
        {
            id: "4",
            title: "Nghệ sĩ",
            count: counts.artists || 0,
            icon: "person.fill",
            route: "/library/artists",
            unit: "nghệ sĩ",
        },
    ];
    useEffect(() => {
        reloadCounts();
    }, []);

    const loadRecentlyPlayed = useCallback(async () => {
        try {
            setLoadingRecent(true);
            const tracks = await trackService.getRecentlyPlayed(4);

            if (tracks.length === 0) {
                setRecentlyPlayed(MOCK_RECENTLY_PLAYED);
                return;
            }

            const formatted: Song[] = tracks.map((item) => ({
                id: item.track._id,
                title: item.track.name,
                artist: item.track.artists.join(", "),
                coverUrl:
                    item.track.album?.images?.[0]?.url ||
                    "https://picsum.photos/200/200",
                duration: 180,
            }));

            setRecentlyPlayed(formatted);
        } catch (error) {
            console.error(" Error loading recently played:", error);
            setRecentlyPlayed(MOCK_RECENTLY_PLAYED);
        } finally {
            setLoadingRecent(false);
        }
    }, []);

    useEffect(() => {
        loadRecentlyPlayed();
    }, [loadRecentlyPlayed]);

    useEffect(() => {
        const handleRecentlyPlayedUpdate = () => {
            loadRecentlyPlayed();
        };

        // Subscribe to event
        appEvents.on(
            APP_EVENTS.RECENTLY_PLAYED_UPDATED,
            handleRecentlyPlayedUpdate,
        );

        // Cleanup
        return () => {
            appEvents.off(
                APP_EVENTS.RECENTLY_PLAYED_UPDATED,
                handleRecentlyPlayedUpdate,
            );
        };
    }, [loadRecentlyPlayed]);

    //Pull to refresh
    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadRecentlyPlayed();
        setRefreshing(false);
    }, [loadRecentlyPlayed]);

    const handleSeeAllRecent = () => {
        router.push("/library/rencently-played");
    };

    return (
        <SafeAreaView className="flex-1 bg-[#080808]" edges={["top"]}>
            <ScrollView
                className="flex-1"
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#1DB954"
                        colors={["#1DB954"]}
                    />
                }
            >
                <LibraryHeader />

                <View className="px-4 mb-6">
                    {loading ? (
                        <View className="py-10 items-center">
                            <ActivityIndicator size="small" color="#1DB954" />
                        </View>
                    ) : (
                        <>
                            <View className="flex-row mb-3">
                                <LibraryCard {...LIBRARY_CATEGORIES[0]} />
                                <LibraryCard {...LIBRARY_CATEGORIES[1]} />
                            </View>
                            <View className="flex-row">
                                <LibraryCard {...LIBRARY_CATEGORIES[2]} />
                                <LibraryCard {...LIBRARY_CATEGORIES[3]} />
                            </View>
                        </>
                    )}
                </View>

                <View className="mb-6">
                    <View className="flex-row justify-between items-center px-5 mb-3">
                        <View className="flex-row items-center gap-2">
                            <Ionicons
                                name="swap-vertical"
                                size={20}
                                color="white"
                            />
                            <Text className="text-white text-sm font-medium">
                                Gần đây
                            </Text>
                        </View>
                        <View className="flex-row items-center gap-3">
                            {/* Nút Refresh thủ công */}
                            <TouchableOpacity
                                onPress={onRefresh}
                                disabled={refreshing}
                            >
                                <Ionicons
                                    name={
                                        refreshing
                                            ? "sync-outline"
                                            : "refresh-outline"
                                    }
                                    size={22}
                                    color={refreshing ? "#1DB954" : "white"}
                                />
                            </TouchableOpacity>

                            {/* Nút Grid */}
                            <TouchableOpacity onPress={handleSeeAllRecent}>
                                <Ionicons
                                    name="grid-outline"
                                    size={22}
                                    color="white"
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {loadingRecent ? (
                        <View className="py-8 items-center">
                            <ActivityIndicator size="small" color="#1DB954" />
                            <Text className="text-gray-500 mt-2 text-sm">
                                Đang tải...
                            </Text>
                        </View>
                    ) : recentlyPlayed.length > 0 ? (
                        recentlyPlayed.map((song) => (
                            <RecentlyPlayedItem
                                key={song.id}
                                song={song}
                                onPress={() => {}}
                                onMorePress={() => {}}
                            />
                        ))
                    ) : (
                        <View className="py-8 items-center">
                            <Ionicons
                                name="musical-notes-outline"
                                size={48}
                                color="#666"
                            />
                            <Text className="text-gray-500 mt-3">
                                Chưa có bài hát nào
                            </Text>
                        </View>
                    )}
                </View>

                <View className="h-24" />
            </ScrollView>
        </SafeAreaView>
    );
}
