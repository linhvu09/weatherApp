import SongItem from "@/components/song/songItem";
import TrackMenuModal from "@/components/song/TrackMenuModal";
import { usePlayer } from "@/contexts/PlayerContext";
import { playlistService } from "@/services/playlist/playlist.service";
import { trackService } from "@/services/track/track.service";
import { SimplifiedTrack } from "@/types/playlist";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SongDetailScreen() {
    const params = useLocalSearchParams();
    const { playTrack } = usePlayer();

    const playlistId = params.playlistId as string;
    const routeTitle = (params.title as string) || "Danh sách bài hát";
    const sourceType = params.sourceType as string;
    const songsDataString = params.songsData as string;

    const [displayedSongs, setDisplayedSongs] = useState<SimplifiedTrack[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedTrack, setSelectedTrack] = useState<any>(null);
    const [menuVisible, setMenuVisible] = useState(false);

    useEffect(() => {
        const loadSongs = async () => {
            setIsLoading(true);

            try {
                if (sourceType === "recently-played" && songsDataString) {
                    setDisplayedSongs(JSON.parse(songsDataString));
                    return;
                }

                if (sourceType === "new-releases" && playlistId) {
                    const result =
                        await playlistService.getPlaylistTracksWithTotal(
                            playlistId,
                        );
                    setDisplayedSongs(result.tracks);
                    return;
                }

                setDisplayedSongs([]);
            } catch (err) {
                console.error("Lỗi tải bài hát:", err);
                setDisplayedSongs([]);
            } finally {
                setIsLoading(false);
            }
        };

        loadSongs();
    }, [sourceType, playlistId, songsDataString]);

    const handleSongPress = useCallback(
        async (song: SimplifiedTrack) => {
            try {
                const spotifyId = song.id.split("-")[0];
                const trackData = await trackService.getTrackById(spotifyId);

                playTrack({
                    id: spotifyId,
                    name: song.title,
                    artists: [{ id: "", name: song.artistName }],
                    album: {
                        id: "",
                        name: "",
                        images: song.imageUrl
                            ? [{ url: song.imageUrl, height: 0, width: 0 }]
                            : [],
                    },
                    duration_ms: song.duration,
                    preview_url: trackData.preview_url,
                    uri: "",
                });

                router.push(`/player/${spotifyId}`);
            } catch (err) {
                console.error("Error playing track:", err);
            }
        },
        [playTrack],
    );

    const handleSongMenuPress = useCallback((song: SimplifiedTrack) => {
        setSelectedTrack({
            id: song.id,
            name: song.title,
            artists: [{ name: song.artistName }],
            album: { images: [{ url: song.imageUrl }] },
            duration_ms: song.duration,
        });
        setMenuVisible(true);
    }, []);

    return (
        <SafeAreaView className="flex-1 bg-[#080808]" edges={["bottom", "top"]}>
            <View
                style={{
                    paddingHorizontal: 24,
                    paddingTop: 16,
                }}
            >
                <View
                    style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: 16,
                    }}
                >
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 h-10 items-center justify-center rounded-full bg-neutral-900"
                    >
                        <Ionicons name="chevron-back" size={24} color="#fff" />
                    </TouchableOpacity>
                    <Text className="text-white text-xl font-bold">
                        {routeTitle}
                    </Text>
                    <View style={{ width: 10 }} />
                </View>
            </View>

            <View className="flex-1 mt-2">
                {isLoading ? (
                    <ActivityIndicator
                        size="large"
                        color="#1DB954"
                        className="mt-10"
                    />
                ) : displayedSongs.length === 0 ? (
                    <View className="flex-1 items-center justify-center">
                        <Ionicons
                            name="musical-notes-outline"
                            size={64}
                            color="#666"
                        />
                        <Text className="text-gray-400 mt-4">
                            Không có bài hát nào
                        </Text>
                    </View>
                ) : (
                    <ScrollView showsVerticalScrollIndicator={false}>
                        {displayedSongs.map((song) => (
                            <SongItem
                                key={song.id}
                                item={song}
                                onPress={() => handleSongPress(song)}
                                onMenuPress={() => handleSongMenuPress(song)}
                            />
                        ))}

                        <View className="h-20" />
                    </ScrollView>
                )}
            </View>

            <TrackMenuModal
                visible={menuVisible}
                track={selectedTrack}
                onClose={() => setMenuVisible(false)}
            />
        </SafeAreaView>
    );
}
