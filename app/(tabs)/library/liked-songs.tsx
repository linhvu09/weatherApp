import { RecentlyPlayedItem } from "@/components/library/recently-played-item";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { usePlayer } from "@/contexts/PlayerContext";
import { artistService } from "@/services/artist/artist.service";
import type { Song } from "@/types/library";
import { Stack, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

type SortOption = "date" | "title" | "artist";

export default function LikedSongsScreen() {
    const router = useRouter();
    const { playTrack } = usePlayer();
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState<SortOption>("date");
    const [likedSongs, setLikedSongs] = useState<Song[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedSong, setSelectedSong] = useState<Song | null>(null);
    const [showMenu, setShowMenu] = useState(false);

    useEffect(() => {
        loadLikedSongs();
    }, []);

    const loadLikedSongs = async () => {
        try {
            setLoading(true);
            const response = await artistService.getLikedSongs();

            const songs: Song[] = response.map((item) => ({
                id: item.track._id,
                title: item.track.name,
                artist: item.track.artists.join(", "),
                coverUrl: `https://picsum.photos/200/200?random=${item.track._id}`,
                duration: 180000,
                preview_url: item.track.preview_url,
            }));

            setLikedSongs(songs);

            Toast.show({
                type: "success",
                text1: "Thành công",
                text2: `Đã tải ${songs.length} bài hát`,
                position: "top",
                visibilityTime: 2000,
            });
        } catch (error: any) {
            console.error("Lỗi tải bài hát yêu thích:", error);
            Toast.show({
                type: "error",
                text1: "Lỗi",
                text2: error.message || "Không thể tải bài hát yêu thích",
                position: "top",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleUnlikeSong = async (songId: string) => {
        try {
            await artistService.unlikeSong(songId);
            setLikedSongs((prev) => prev.filter((song) => song.id !== songId));
            setShowMenu(false);

            Toast.show({
                type: "success",
                text1: "Đã xóa",
                text2: "Bài hát đã được xóa khỏi danh sách yêu thích",
                position: "bottom",
                visibilityTime: 2000,
            });
        } catch (error: any) {
            Toast.show({
                type: "error",
                text1: "Lỗi",
                text2: error.message || "Không thể bỏ thích bài hát",
                position: "top",
            });
        }
    };

    const handleSongPress = (song: Song) => {
        const track = {
            id: song.id,
            name: song.title,
            artists: [{ id: "1", name: song.artist }],
            album: {
                id: "1",
                name: song.title,
                images: [
                    {
                        url: song.coverUrl,
                        height: 640,
                        width: 640,
                    },
                ],
            },
            duration_ms: song.duration,
            preview_url: song.preview_url,
            uri: `spotify:track:${song.id}`,
        };

        playTrack(track);

        Toast.show({
            type: "info",
            text1: "Đang phát",
            text2: song.title,
            position: "bottom",
            visibilityTime: 1500,
        });

        setTimeout(() => {
            router.push(`/player/${song.id}`);
        }, 0);
    };

    const handlePlayAll = () => {
        if (displayedSongs.length === 0) {
            Toast.show({
                type: "info",
                text1: "Thông báo",
                text2: "Không có bài hát nào để phát",
                position: "top",
            });
            return;
        }
        handleSongPress(displayedSongs[0]);
    };

    const handleShuffle = () => {
        if (displayedSongs.length === 0) {
            Toast.show({
                type: "info",
                text1: "Thông báo",
                text2: "Không có bài hát nào để phát",
                position: "top",
            });
            return;
        }
        const randomIndex = Math.floor(Math.random() * displayedSongs.length);
        handleSongPress(displayedSongs[randomIndex]);
    };

    const handleMorePress = (song: Song) => {
        setSelectedSong(song);
        setShowMenu(true);
    };

    const getSortedAndFilteredSongs = () => {
        let filtered = likedSongs.filter(
            (song) =>
                song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                song.artist.toLowerCase().includes(searchQuery.toLowerCase()),
        );

        switch (sortBy) {
            case "title":
                return filtered.sort((a, b) =>
                    a.title.localeCompare(b.title, "vi"),
                );
            case "artist":
                return filtered.sort((a, b) =>
                    a.artist.localeCompare(b.artist, "vi"),
                );
            default:
                return filtered;
        }
    };

    const displayedSongs = getSortedAndFilteredSongs();

    const getSortLabel = () => {
        switch (sortBy) {
            case "title":
                return "Sắp xếp: Tên bài hát";
            case "artist":
                return "Sắp xếp: Nghệ sĩ";
            default:
                return "Sắp xếp: Mới nhất";
        }
    };

    const toggleSort = () => {
        if (sortBy === "date") setSortBy("title");
        else if (sortBy === "title") setSortBy("artist");
        else setSortBy("date");
    };

    if (loading) {
        return (
            <SafeAreaView className="flex-1 bg-black items-center justify-center">
                <ActivityIndicator size="large" color="#1DB954" />
                <Text className="text-gray-400 mt-4">Đang tải...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
            <Stack.Screen options={{ headerShown: false }} />

            {/* ...existing code... */}

            {/* Song List */}
            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                {displayedSongs.length === 0 ? (
                    <Animated.View
                        entering={FadeInUp.duration(300)}
                        className="flex-1 items-center justify-center py-20"
                    >
                        <IconSymbol
                            name="magnifyingglass"
                            size={64}
                            color="#666"
                        />
                        <Text className="text-gray-400 mt-4 text-center text-base">
                            {searchQuery
                                ? "Không tìm thấy bài hát nào"
                                : "Chưa có bài hát yêu thích"}
                        </Text>
                    </Animated.View>
                ) : (
                    displayedSongs.map((song, index) => (
                        <Animated.View
                            key={song.id}
                            entering={FadeInUp.delay(index * 30)
                                .duration(300)
                                .springify()}
                        >
                            <RecentlyPlayedItem
                                song={song}
                                onPress={() => handleSongPress(song)}
                                onMorePress={() => handleMorePress(song)}
                            />
                        </Animated.View>
                    ))
                )}

                <View className="h-24" />
            </ScrollView>

            {/* ...existing code... */}

            {/* Toast Component - Thêm ở cuối */}
            <Toast />
        </SafeAreaView>
    );
}
