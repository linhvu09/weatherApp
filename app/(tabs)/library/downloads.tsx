import SongItem from "@/components/song/songItem";
import TrackMenuModal from "@/components/song/TrackMenuModal";
import { usePlayer } from "@/contexts/PlayerContext";
import { trackService } from "@/services";
import type { Song } from "@/types/library";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

type SortOption = "date" | "title" | "artist";

const DOWNLOADED_SONGS: Song[] = [
    {
        id: "7lmeHLHBe4nmXzuXc0HDjk",
        title: "Testify",
        artist: "The Chainsmokers, Charlee",
        coverUrl: "https://picsum.photos/200/200?random=1",
        duration: 180000,
    },
    {
        id: "5rSAUmbOg4giDrM29vUyHe",
        title: "Nơi Này Có Anh",
        artist: "Sơn Tùng M-TP",
        coverUrl: "https://picsum.photos/200/200?random=2",
        duration: 200000,
    },
    {
        id: "3",
        title: "Beach House",
        artist: "The Chainsmokers - Sick",
        coverUrl: "https://picsum.photos/200/200?random=3",
        duration: 190000,
    },
    {
        id: "4",
        title: "Kills You Slowly",
        artist: "The Chainsmokers - World",
        coverUrl: "https://picsum.photos/200/200?random=4",
        duration: 210000,
    },
    {
        id: "5",
        title: "Setting Fires",
        artist: "The Chainsmokers, XYLO",
        coverUrl: "https://picsum.photos/200/200?random=5",
        duration: 195000,
    },
    {
        id: "6",
        title: "Somebody",
        artist: "The Chainsmokers, Drew",
        coverUrl: "https://picsum.photos/200/200?random=6",
        duration: 205000,
    },
    {
        id: "7",
        title: "Thunder",
        artist: "Imagine Dragons - Summer",
        coverUrl: "https://picsum.photos/200/200?random=7",
        duration: 187000,
    },
    {
        id: "8",
        title: "High On Life",
        artist: "Martin Garrix, Bonn - High On",
        coverUrl: "https://picsum.photos/200/200?random=8",
        duration: 223000,
    },
];

export default function DownloadsScreen() {
    const router = useRouter();
    const { playTrack, currentTrack, isPlaying } = usePlayer();
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState<SortOption>("date");
    const [downloadedSongs, setDownloadedSongs] =
        useState<Song[]>(DOWNLOADED_SONGS);
    const [loading, setLoading] = useState(false);
    const [selectedSong, setSelectedSong] = useState<Song | null>(null);
    const [showMenu, setShowMenu] = useState(false);

    useEffect(() => {
        const getToken = async () => {
            await AsyncStorage.getItem("userToken");
        };
        getToken();
    }, []);

    const handleSongPress = async (song: Song) => {
        try {
            const trackData = await trackService.getTrackById(song.id);

            const track = {
                id: trackData._id || trackData.id || song.id,
                name: trackData.name || song.title,
                artists:
                    trackData.artists && Array.isArray(trackData.artists)
                        ? trackData.artists.map(
                              (name: string, idx: number) => ({
                                  id:
                                      trackData.artist_ids?.[idx] ||
                                      `artist-${idx}`,
                                  name: name,
                              }),
                          )
                        : [{ id: "1", name: song.artist }],
                album: {
                    id: trackData.album_id || "1",
                    name: trackData.album || song.title,
                    images: [
                        {
                            url: song.coverUrl,
                            height: 640,
                            width: 640,
                        },
                    ],
                },
                duration_ms: song.duration,
                preview_url: trackData.preview_url || undefined,
                uri: `spotify:track:${trackData._id || trackData.id || song.id}`,
            };

            if (!track.preview_url) {
                Alert.alert(
                    "Thông báo",
                    "Bài hát này không có preview nên không thể phát",
                );
                return;
            }

            playTrack(track);

            setTimeout(() => {
                router.push(`/player/${song.id}`);
            }, 100);
        } catch (error: any) {
            console.error("Message:", error.message);
            Alert.alert("Lỗi", "Không thể phát bài hát");
        }
    };

    const handlePlayAll = () => {
        if (displayedSongs.length === 0) return;
        handleSongPress(displayedSongs[0]);
    };

    const handleShuffle = () => {
        if (displayedSongs.length === 0) return;
        const randomIndex = Math.floor(Math.random() * displayedSongs.length);
        handleSongPress(displayedSongs[randomIndex]);
    };

    const handleMorePress = (song: Song) => {
        setSelectedSong(song);
        setShowMenu(true);
    };

    const handleDeleteDownload = (songId: string) => {
        Alert.alert(
            "Xác nhận",
            "Bạn có chắc muốn xóa bài hát này khỏi tải xuống?",
            [
                { text: "Hủy", style: "cancel" },
                {
                    text: "Xóa",
                    style: "destructive",
                    onPress: () => {
                        setDownloadedSongs((prev) =>
                            prev.filter((song) => song.id !== songId),
                        );
                        setShowMenu(false);
                        Alert.alert("Thành công", "Đã xóa bài hát");
                    },
                },
            ],
        );
    };

    const getSortedAndFilteredSongs = () => {
        let filtered = downloadedSongs.filter(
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
        <SafeAreaView className="flex-1 bg-[#080808]" edges={["top"]}>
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
                        Tải xuống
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
                                        : "cloud-download-outline"
                                }
                                size={64}
                                color="#666"
                            />
                        </View>
                        <Text className="text-white text-xl font-bold mb-2">
                            {searchQuery
                                ? "Không tìm thấy"
                                : "Chưa có bài hát nào"}
                        </Text>
                        <Text className="text-gray-400 text-center text-base">
                            {searchQuery
                                ? "Thử tìm kiếm với từ khóa khác"
                                : "Hãy tải xuống bài hát để nghe offline"}
                        </Text>
                    </Animated.View>
                ) : (
                    displayedSongs.map((song, index) => {
                        const isCurrentTrack = currentTrack?.id === song.id;

                        return (
                            <Animated.View
                                key={song.id}
                                entering={FadeInUp.delay(index * 30)
                                    .duration(300)
                                    .springify()}
                            >
                                <SongItem
                                    item={{
                                        id: song.id,
                                        title: song.title,
                                        artistName: song.artist,
                                        imageUrl: song.coverUrl,
                                        duration: song.duration,
                                    }}
                                    onPress={() => handleSongPress(song)}
                                    onMenuPress={() => handleMorePress(song)}
                                    isCurrentTrack={isCurrentTrack}
                                    isPlaying={isPlaying && isCurrentTrack}
                                />
                            </Animated.View>
                        );
                    })
                )}

                <View className="h-24" />
            </ScrollView>

            <TrackMenuModal
                visible={showMenu}
                track={
                    selectedSong
                        ? {
                              id: selectedSong.id,
                              name: selectedSong.title,
                              artists: [{ name: selectedSong.artist }],
                              album: {
                                  images: [{ url: selectedSong.coverUrl }],
                              },
                              duration_ms: selectedSong.duration,
                          }
                        : null
                }
                onClose={() => setShowMenu(false)}
                customActions={
                    selectedSong
                        ? [
                              {
                                  icon: "trash-outline",
                                  label: "Xóa tải xuống",
                                  onPress: () =>
                                      handleDeleteDownload(selectedSong.id),
                                  color: "#ef4444",
                                  bgColor: "bg-red-500/10",
                              },
                              {
                                  icon: "play",
                                  label: "Phát ngay",
                                  onPress: () => handleSongPress(selectedSong),
                                  color: "#1DB954",
                                  bgColor: "bg-green-500/10",
                              },
                          ]
                        : []
                }
            />
        </SafeAreaView>
    );
}
