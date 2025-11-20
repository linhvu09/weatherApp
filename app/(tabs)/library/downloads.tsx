import { RecentlyPlayedItem } from "@/components/library/recently-played-item";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { usePlayer } from "@/contexts/PlayerContext";
import { trackService } from "@/services";
import type { Song } from "@/types/library";
import { Stack, useRouter } from "expo-router";
import {
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect } from "react";

const DOWNLOADED_SONGS: Song[] = [
    {
        id: "7lmeHLHBe4nmXzuXc0HDjk",
        title: "Testify",
        artist: "The Chainsmokers, Charlee",
        coverUrl: "https://picsum.photos/200/200?random=1",
        duration: 180000, // ms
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
    const { playTrack } = usePlayer();

    // Log token khi component mount
    useEffect(() => {
        const getToken = async () => {
            const token = await AsyncStorage.getItem("userToken");
            console.log("====================================");
            console.log("🔑 YOUR TOKEN:", token);
            console.log("====================================");
        };
        getToken();
    }, []);

    const handleSongPress = async (song: Song) => {
        try {
            console.log("====================================");
            console.log("🎵 LOADING TRACK");
            console.log("Title:", song.title);
            console.log("ID:", song.id);
            console.log("Calling API:", `api/tracks/${song.id}`);
            console.log("====================================");

            const trackData = await trackService.getTrackById(song.id);

            console.log("====================================");
            console.log("✅ API RESPONSE SUCCESS");
            console.log("Track Data:", JSON.stringify(trackData, null, 2));
            console.log("====================================");

            // Convert TrackMockData to Track format with safe checks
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

            console.log("====================================");
            console.log("🎼 TRACK OBJECT CREATED");
            console.log("Name:", track.name);
            console.log("Preview URL:", track.preview_url);
            console.log("Has preview:", !!track.preview_url);
            console.log("====================================");

            if (!track.preview_url) {
                console.warn("⚠️ No preview URL available");
                alert("Bài hát này không có preview URL để phát");
                return;
            }

            console.log("▶️ Starting playback...");
            // Play track
            playTrack(track);

            // Navigate to player
            console.log("🔄 Navigating to player...");
            setTimeout(() => {
                router.push(`/player/${song.id}`);
            }, 100);
        } catch (error: any) {
            console.log("====================================");
            console.error("❌ ERROR DETAILS:");
            console.error("Message:", error.message);
            console.error("Response:", error.response?.data);
            console.error("Status:", error.response?.status);
            console.error("Full error:", error);
            console.log("====================================");
            alert(`Lỗi: ${error.response?.data?.message || error.message}`);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
            <Stack.Screen options={{ headerShown: false }} />

            {/* Header */}
            <View className="px-5 pt-3 pb-4">
                <View className="flex-row items-center mb-4">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="mr-4"
                    >
                        <IconSymbol
                            name="chevron.left"
                            size={24}
                            color="#fff"
                        />
                    </TouchableOpacity>
                    <Text className="text-white text-2xl font-bold">
                        Tải xuống
                    </Text>
                </View>

                <Text className="text-gray-400 text-sm mb-4">
                    {DOWNLOADED_SONGS.length} bài hát đã tải
                </Text>

                {/* Search Bar */}
                <View className="flex-row items-center bg-gray-800 rounded-lg px-4 py-3">
                    <IconSymbol
                        name="magnifyingglass"
                        size={20}
                        color="#9ca3af"
                    />
                    <TextInput
                        placeholder="Tìm kiếm"
                        placeholderTextColor="#9ca3af"
                        className="flex-1 ml-3 text-white text-base"
                    />
                    <TouchableOpacity>
                        <IconSymbol
                            name="arrow.up.arrow.down"
                            size={20}
                            color="#9ca3af"
                        />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Song List */}
            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                {DOWNLOADED_SONGS.map((song) => (
                    <RecentlyPlayedItem
                        key={song.id}
                        song={song}
                        onPress={() => handleSongPress(song)}
                        onMorePress={() => console.log("More:", song.title)}
                    />
                ))}

                <View className="h-24" />
            </ScrollView>
        </SafeAreaView>
    );
}
