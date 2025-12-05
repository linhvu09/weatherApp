import { RecentlyPlayedItem } from "@/components/library/recently-played-item";
import { usePlayer } from "@/contexts/PlayerContext";
import { trackService } from "@/services";
import type { Song } from "@/types/library";
import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Modal,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import Animated, { FadeIn, FadeInUp, FadeOut } from "react-native-reanimated";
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
            const response = await trackService.getLikedSongs();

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
            await trackService.unlikeSong(songId);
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
                return "Tên bài hát";
            case "artist":
                return "Nghệ sĩ";
            default:
                return "Mới nhất";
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
                <Text className="text-gray-400 mt-4 text-base">
                    Đang tải...
                </Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
            <Stack.Screen options={{ headerShown: false }} />

            {/* Header */}
            <View className="px-6 py-4">
                <View className="flex-row items-center justify-between mb-4">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 h-10 items-center justify-center rounded-full bg-neutral-900"
                    >
                        <Ionicons name="chevron-back" size={24} color="#fff" />
                    </TouchableOpacity>
                    <Text className="text-white text-xl font-bold">
                        Bài hát yêu thích
                    </Text>
                    <View className="w-10" />
                </View>

                {/* Search Bar */}
                <View className="flex-row items-center bg-neutral-900 rounded-full px-4 py-3 mb-4">
                    <Ionicons name="search" size={20} color="#666" />
                    <TextInput
                        placeholder="Tìm kiếm bài hát..."
                        placeholderTextColor="#666"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        className="flex-1 ml-3 text-white text-base"
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery("")}>
                            <Ionicons
                                name="close-circle"
                                size={20}
                                color="#666"
                            />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Stats & Controls */}
                <View className="flex-row items-center justify-between mb-4">
                    <View>
                        <Text className="text-gray-400 text-sm">
                            {displayedSongs.length} bài hát
                        </Text>
                        <TouchableOpacity
                            onPress={toggleSort}
                            className="flex-row items-center mt-1"
                        >
                            <Ionicons
                                name="swap-vertical"
                                size={16}
                                color="#1DB954"
                            />
                            <Text className="text-green-500 text-sm ml-1 font-medium">
                                {getSortLabel()}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <View className="flex-row gap-3">
                        <TouchableOpacity
                            onPress={handlePlayAll}
                            className="bg-green-500 rounded-full w-12 h-12 items-center justify-center"
                            style={{
                                shadowColor: "#1DB954",
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.3,
                                shadowRadius: 8,
                                elevation: 5,
                            }}
                        >
                            <Ionicons name="play" size={24} color="#000" />
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={handleShuffle}
                            className="bg-neutral-800 rounded-full w-12 h-12 items-center justify-center border border-neutral-700"
                        >
                            <Ionicons name="shuffle" size={20} color="#fff" />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {/* Song List */}
            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                {displayedSongs.length === 0 ? (
                    <Animated.View
                        entering={FadeInUp.duration(300)}
                        className="flex-1 items-center justify-center py-20 px-6"
                    >
                        <View className="bg-neutral-900 rounded-full p-8 mb-6">
                            <Ionicons
                                name={
                                    searchQuery
                                        ? "search-outline"
                                        : "heart-outline"
                                }
                                size={64}
                                color="#666"
                            />
                        </View>
                        <Text className="text-white text-xl font-bold mb-2">
                            {searchQuery
                                ? "Không tìm thấy"
                                : "Chưa có bài hát yêu thích"}
                        </Text>
                        <Text className="text-gray-400 text-center text-base">
                            {searchQuery
                                ? "Thử tìm kiếm với từ khóa khác"
                                : "Hãy thêm bài hát vào danh sách yêu thích"}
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

            {/* Bottom Sheet Menu */}
            <Modal
                visible={showMenu}
                transparent
                animationType="fade"
                onRequestClose={() => setShowMenu(false)}
            >
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => setShowMenu(false)}
                    className="flex-1 bg-black/80"
                >
                    <View className="flex-1 justify-end">
                        <Animated.View
                            entering={FadeIn.duration(200)}
                            exiting={FadeOut.duration(200)}
                        >
                            <TouchableOpacity
                                activeOpacity={1}
                                className="bg-neutral-900 rounded-t-3xl px-6 py-6"
                            >
                                {selectedSong && (
                                    <>
                                        {/* Song Info */}
                                        <View className="flex-row items-center mb-6 pb-6 border-b border-neutral-800">
                                            <View className="w-14 h-14 bg-neutral-800 rounded-lg mr-4 items-center justify-center">
                                                <Ionicons
                                                    name="musical-notes"
                                                    size={24}
                                                    color="#1DB954"
                                                />
                                            </View>
                                            <View className="flex-1">
                                                <Text
                                                    className="text-white font-semibold text-base mb-1"
                                                    numberOfLines={1}
                                                >
                                                    {selectedSong.title}
                                                </Text>
                                                <Text
                                                    className="text-gray-400 text-sm"
                                                    numberOfLines={1}
                                                >
                                                    {selectedSong.artist}
                                                </Text>
                                            </View>
                                        </View>

                                        {/* Menu Options */}
                                        <TouchableOpacity
                                            onPress={() =>
                                                handleUnlikeSong(
                                                    selectedSong.id,
                                                )
                                            }
                                            className="flex-row items-center py-4 px-4 rounded-xl bg-red-500/10 mb-3"
                                        >
                                            <View className="w-10 h-10 bg-red-500/20 rounded-full items-center justify-center mr-4">
                                                <Ionicons
                                                    name="heart-dislike"
                                                    size={20}
                                                    color="#ef4444"
                                                />
                                            </View>
                                            <Text className="text-red-500 font-semibold text-base">
                                                Bỏ thích
                                            </Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            onPress={() =>
                                                handleSongPress(selectedSong)
                                            }
                                            className="flex-row items-center py-4 px-4 rounded-xl bg-neutral-800 mb-3"
                                        >
                                            <View className="w-10 h-10 bg-green-500/20 rounded-full items-center justify-center mr-4">
                                                <Ionicons
                                                    name="play"
                                                    size={20}
                                                    color="#1DB954"
                                                />
                                            </View>
                                            <Text className="text-white font-medium text-base">
                                                Phát ngay
                                            </Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            onPress={() => setShowMenu(false)}
                                            className="py-4 px-4 rounded-xl bg-neutral-800 items-center mt-2"
                                        >
                                            <Text className="text-gray-400 font-medium text-base">
                                                Đóng
                                            </Text>
                                        </TouchableOpacity>
                                    </>
                                )}
                            </TouchableOpacity>
                        </Animated.View>
                    </View>
                </TouchableOpacity>
            </Modal>

            <Toast />
        </SafeAreaView>
    );
}
