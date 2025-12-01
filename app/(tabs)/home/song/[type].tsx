import { playlistService } from "@/services/playlist/playlist.service";
import { SimplifiedTrack } from "@/types/playlist";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Image,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface DisplayTrack extends SimplifiedTrack {
    image?: { uri: string };
}

const SongItem: React.FC<{ item: SimplifiedTrack }> = ({ item }) => {
    const handleTrackPress = () => {};
    const handleMenuPress = () => {};

    const imageUrl =
        item.imageUrl || "https://via.placeholder.com/80x80.png?text=New";
    const artistText = item.artistName || "Unknown Artist";

    return (
        <View
            style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: 16,
            }}
        >
            <TouchableOpacity
                onPress={handleTrackPress}
                style={{
                    flex: 1,
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 8,
                }}
            >
                <Image
                    source={{ uri: imageUrl }}
                    style={{
                        width: 48,
                        height: 48,
                        borderRadius: 8,
                        marginRight: 12,
                    }}
                />
                <View style={{ flex: 1 }}>
                    <Text
                        style={{
                            color: "white",
                            fontSize: 16,
                            fontWeight: "600",
                        }}
                        numberOfLines={1}
                    >
                        {item.title}
                    </Text>
                    <Text
                        style={{ color: "#888", fontSize: 14 }}
                        numberOfLines={1}
                    >
                        {artistText}
                    </Text>
                </View>
            </TouchableOpacity>

            <TouchableOpacity
                onPress={handleMenuPress}
                style={{ paddingVertical: 8, paddingLeft: 12 }}
            >
                <Ionicons name="ellipsis-vertical" size={20} color="gray" />
            </TouchableOpacity>
        </View>
    );
};

export default function SongDetailScreen() {
    const params = useLocalSearchParams();

    const playlistId = params.playlistId as string;
    const routeTitle = (params.title as string) || "Danh sách bài hát";
    const songsDataString = params.songsData as string;
    const sourceType = params.sourceType as string;

    const [displayedSongs, setDisplayedSongs] = useState<SimplifiedTrack[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadSongs = async () => {
            setIsLoading(true);

            if (sourceType === "recently-played" && songsDataString) {
                try {
                    const songs = JSON.parse(songsDataString) as DisplayTrack[];
                    setDisplayedSongs(songs);
                    setIsLoading(false);
                } catch (e) {
                    console.error("Lỗi parsing dữ liệu nghe gần đây:", e);
                    setDisplayedSongs([]);
                    setIsLoading(false);
                }
            } else if (sourceType === "new-releases" && playlistId) {
                try {
                    const result =
                        await playlistService.getPlaylistTracksWithTotal(
                            playlistId,
                        );

                    setDisplayedSongs(result.tracks);
                    setIsLoading(false);
                } catch (e) {
                    console.error("Lỗi tải dữ liệu thật Spotify:", e);
                    setDisplayedSongs([]);
                    setIsLoading(false);
                }
            } else {
                setDisplayedSongs([]);
                setIsLoading(false);
            }
        };

        loadSongs();
    }, [sourceType, playlistId, songsDataString]);

    return (
        <SafeAreaView style={{ flex: 1 }} edges={["bottom"]}>
            <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={{
                        position: "absolute",
                        top: 10,
                        left: 10,
                        zIndex: 10,
                        backgroundColor: "rgba(0,0,0,0.5)",
                        borderRadius: 999,
                        padding: 8,
                    }}
                >
                    <Ionicons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>

                <Text
                    style={{
                        color: "white",
                        fontSize: 24,
                        fontWeight: "800",
                        textAlign: "center",
                        marginTop: 4,
                    }}
                >
                    {routeTitle}
                </Text>
            </View>

            <View style={{ flex: 1, marginTop: 10 }}>
                {isLoading ? (
                    <ActivityIndicator
                        size="large"
                        color="#1DB954"
                        className="mt-10"
                    />
                ) : (
                    <ScrollView showsVerticalScrollIndicator={false}>
                        {displayedSongs.map((song) => (
                            <SongItem key={song.id} item={song} />
                        ))}
                        <View style={{ height: 20 }} />
                    </ScrollView>
                )}
            </View>
        </SafeAreaView>
    );
}
