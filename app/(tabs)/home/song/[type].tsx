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
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { playlistService } from "@/services/playlist/playlist.service";
import { SimplifiedTrack } from "@/types/playlist";

interface DisplayTrack extends SimplifiedTrack {
    image?: { uri: string };
}

const SongItem: React.FC<{ item: SimplifiedTrack }> = ({ item }) => {
    const imageUrl =
        item.imageUrl || "https://via.placeholder.com/80x80.png?text=New";
    const artistText = item.artistName || "Unknown Artist";

    return (
        <View
            style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: 4,
            }}
        >
            <TouchableOpacity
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

            <TouchableOpacity style={{ paddingVertical: 8, paddingLeft: 12 }}>
                <Ionicons name="ellipsis-vertical" size={20} color="gray" />
            </TouchableOpacity>
        </View>
    );
};

export default function SongDetailScreen() {
    const insets = useSafeAreaInsets();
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
                } catch (e) {
                    console.error("Lỗi parsing dữ liệu nghe gần đây:", e);
                    setDisplayedSongs([]);
                } finally {
                    setIsLoading(false);
                }
            } else if (sourceType === "new-releases" && playlistId) {
                try {
                    const result =
                        await playlistService.getPlaylistTracksWithTotal(
                            playlistId,
                        );
                    setDisplayedSongs(result.tracks);
                } catch (e) {
                    console.error("Lỗi tải dữ liệu thật Spotify:", e);
                    setDisplayedSongs([]);
                } finally {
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
        <View style={{ flex: 1, backgroundColor: "transparent" }}>
            <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={{
                        position: "absolute",
                        top: insets.top + 10,
                        left: 16,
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
                        marginTop: insets.top + 4,
                    }}
                    numberOfLines={1}
                >
                    {routeTitle}
                </Text>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingHorizontal: 16,
                    paddingBottom: 20,
                    paddingTop: 10,
                }}
            >
                {isLoading ? (
                    <ActivityIndicator
                        size="large"
                        color="#1DB954"
                        style={{ marginTop: 50 }}
                    />
                ) : (
                    displayedSongs.map((song) => (
                        <SongItem key={song.id} item={song} />
                    ))
                )}
                <View style={{ height: 80 }} />
            </ScrollView>
        </View>
    );
}
