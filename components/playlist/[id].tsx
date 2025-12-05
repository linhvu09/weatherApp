import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { formatDurationToHMS } from "@/data/formatTime";
import { albumService } from "@/services/album/album.service";
import { playlistService } from "@/services/playlist/playlist.service";
import { SimplifiedTrack } from "@/types/playlist";
import FollowButton from "@/components/artist/FollowButton";
import TrackMenuModal from "@/components/ui/TrackMenuModal";

const SongItem: React.FC<{
    item: SimplifiedTrack;
    onMenuPress: () => void;
}> = ({ item, onMenuPress }) => {
    const handleTrackPress = () => {};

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
                    source={{
                        uri:
                            item.imageUrl ||
                            "https://via.placeholder.com/80x80.png?text=New",
                    }}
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
                        {item.artistName}
                    </Text>
                </View>
            </TouchableOpacity>

            <TouchableOpacity
                onPress={onMenuPress}
                style={{ paddingVertical: 8, paddingLeft: 12 }}
            >
                <Ionicons name="ellipsis-vertical" size={20} color="gray" />
            </TouchableOpacity>
        </View>
    );
};

export default function PlaylistDetailScreen() {
    const params = useLocalSearchParams();
    const { albumTitle, subtitle, image, playlistId, type } = params;

    const [albumSongs, setAlbumSongs] = useState<SimplifiedTrack[]>([]);
    const [totalDuration, setTotalDuration] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isUserPlaylist, setIsUserPlaylist] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [selectedTrack, setSelectedTrack] = useState<any>(null);
    const [menuVisible, setMenuVisible] = useState(false);

    useEffect(() => {
        const fetchPlaylistSongs = async () => {
            if (!playlistId || Array.isArray(playlistId)) {
                setError("Lỗi: Không tìm thấy ID Playlist.");
                setIsLoading(false);
                return;
            }

            try {
                // ✅ Check if it's a User Backend Playlist (MongoDB ObjectId format)
                const isMongoId = /^[0-9a-fA-F]{24}$/.test(
                    playlistId as string,
                );

                if (isMongoId) {
                    // User playlist from backend
                    setIsUserPlaylist(true);
                    const playlistData =
                        await playlistService.getPlaylistByIdFromBackend(
                            playlistId as string,
                        );

                    if (playlistData && playlistData.songs) {
                        // Convert backend songs to SimplifiedTrack format
                        const tracks: SimplifiedTrack[] =
                            playlistData.songs.map(
                                (song: any, index: number) => ({
                                    id: song._id || `song-${index}`,
                                    title: song.title || song.name || "Unknown",
                                    artistName: song.artist || "Unknown Artist",
                                    imageUrl:
                                        song.coverImage ||
                                        song.coverUrl ||
                                        "https://picsum.photos/200/200",
                                    duration: song.duration || 180000,
                                }),
                            );

                        setAlbumSongs(tracks);
                        const total = tracks.reduce(
                            (sum, t) => sum + t.duration,
                            0,
                        );
                        setTotalDuration(total);
                    } else {
                        setAlbumSongs([]);
                        setTotalDuration(0);
                    }
                } else if (type === "album") {
                    setIsUserPlaylist(false);
                    const albumTracks = await albumService.getAlbumTracks(
                        playlistId as string,
                    );

                    const simplifiedTracks: SimplifiedTrack[] = albumTracks.map(
                        (track: any, index: number) => ({
                            id: `${track.id || "unknown"}-${index}`,
                            title: track.name || track.title || "Unknown",
                            artistName: track.artists
                                ? track.artists
                                      .map((a: any) => a.name)
                                      .join(", ")
                                : "Unknown Artist",
                            imageUrl:
                                track.album?.images[0]?.url ||
                                "https://picsum.photos/200/200",
                            duration: track.duration_ms || 180000,
                        }),
                    );

                    setAlbumSongs(simplifiedTracks);
                    const total = simplifiedTracks.reduce(
                        (sum, t) => sum + t.duration,
                        0,
                    );
                    setTotalDuration(total);
                } else {
                    setIsUserPlaylist(false);
                    const trackData =
                        await playlistService.getPlaylistTracksWithTotal(
                            playlistId as string,
                        );
                    setAlbumSongs(trackData.tracks);
                    setTotalDuration(trackData.totalDuration);
                }

                setError(null);
            } catch (err: any) {
                console.error("Lỗi khi tải Playlist:", err);
                setError("Không thể tải dữ liệu bài hát.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchPlaylistSongs();
    }, [playlistId, type]);

    const handleDeletePlaylist = () => {
        Alert.alert(
            "Delete Playlist",
            `Are you sure you want to delete "${albumTitle}"? This action cannot be undone.`,
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            setIsDeleting(true);
                            await playlistService.deletePlaylist(
                                playlistId as string,
                            );
                            Alert.alert(
                                "Success",
                                "Playlist deleted successfully",
                                [
                                    {
                                        text: "OK",
                                        onPress: () => router.back(),
                                    },
                                ],
                            );
                        } catch (error) {
                            console.error("Error deleting playlist:", error);
                            Alert.alert("Error", "Failed to delete playlist");
                        } finally {
                            setIsDeleting(false);
                        }
                    },
                },
            ],
        );
    };

    const handleLikeToggle = () => {
        // TODO: Implement like/unlike for Spotify playlists
        Alert.alert("Coming Soon", "Like feature will be available soon!");
    };

    const handleSongMenuPress = (song: SimplifiedTrack) => {
        const trackForMenu = {
            id: song.id,
            name: song.title,
            artists: [{ name: song.artistName }],
            album: {
                images: [{ url: song.imageUrl }],
            },
            duration_ms: song.duration,
            preview_url: null,
            uri: null,
        };
        setSelectedTrack(trackForMenu);
        setMenuVisible(true);
    };

    if (isLoading) {
        return (
            <SafeAreaView
                style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: "#000",
                }}
            >
                <ActivityIndicator size="large" color="#1DB954" />
                <Text style={{ color: "white", marginTop: 10 }}>
                    Đang tải Playlist...
                </Text>
            </SafeAreaView>
        );
    }

    if (error) {
        return (
            <SafeAreaView
                style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: "#000",
                }}
            >
                <Text
                    style={{ color: "red", textAlign: "center", padding: 20 }}
                >
                    {error}
                </Text>
            </SafeAreaView>
        );
    }

    const formattedDuration = formatDurationToHMS(totalDuration);

    return (
        <SafeAreaView
            style={{ flex: 1, backgroundColor: "#000" }}
            edges={["bottom"]}
        >
            <View>
                <View style={{ position: "relative" }}>
                    <Image
                        source={{ uri: image as string }}
                        style={{
                            width: "100%",
                            height: 260,
                            borderRadius: 0,
                        }}
                        resizeMode="cover"
                    />

                    <View
                        style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundColor: "rgba(0,0,0,0.3)",
                            borderRadius: 0,
                        }}
                    />

                    <TouchableOpacity
                        onPress={() => router.back()}
                        style={{
                            position: "absolute",
                            top: 8,
                            left: 16,
                            backgroundColor: "rgba(0,0,0,0.5)",
                            borderRadius: 999,
                            padding: 8,
                        }}
                    >
                        <Ionicons name="arrow-back" size={24} color="white" />
                    </TouchableOpacity>

                    <View
                        style={{
                            position: "absolute",
                            bottom: 16,
                            left: 16,
                            right: 16,
                        }}
                    >
                        <Text
                            style={{
                                color: "#ccc",
                                fontSize: 16,
                                fontWeight: "500",
                                textAlign: "left",
                            }}
                        >
                            {subtitle}
                        </Text>
                        <Text
                            style={{
                                color: "white",
                                fontSize: 28,
                                fontWeight: "800",
                                textAlign: "left",
                            }}
                            numberOfLines={2}
                        >
                            {albumTitle}
                        </Text>
                    </View>
                </View>

                <View
                    style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginTop: 14,
                        paddingHorizontal: 16,
                    }}
                >
                    <View
                        style={{
                            flexDirection: "column",
                            justifyContent: "center",
                        }}
                    >
                        <Text
                            style={{
                                color: "#aaa",
                                fontSize: 14,
                                fontWeight: "500",
                            }}
                        >
                            {formattedDuration}
                        </Text>
                    </View>

                    <View
                        style={{
                            flexDirection: "row",
                            justifyContent: "flex-end",
                            alignItems: "center",
                            gap: 6,
                        }}
                    >
                        {/* ✅ Conditional button: Delete for user playlist, Follow for Spotify */}
                        {isUserPlaylist ? (
                            <TouchableOpacity
                                onPress={handleDeletePlaylist}
                                disabled={isDeleting}
                            >
                                <Ionicons
                                    name="trash-outline"
                                    size={28}
                                    color={isDeleting ? "#666" : "#ef4444"}
                                />
                            </TouchableOpacity>
                        ) : (
                            <FollowButton
                                artistId={playlistId as string}
                                artistName={albumTitle as string}
                                artistImage={image as string}
                            />
                        )}

                        <TouchableOpacity>
                            <Ionicons
                                name="ellipsis-vertical"
                                size={28}
                                color="white"
                            />
                        </TouchableOpacity>

                        <TouchableOpacity>
                            <Ionicons
                                name="play-circle-sharp"
                                size={48}
                                color="#1DB954"
                            />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            <View style={{ flex: 1, marginTop: 10 }}>
                <ScrollView showsVerticalScrollIndicator={false}>
                    {albumSongs.length === 0 ? (
                        <View style={{ alignItems: "center", paddingTop: 40 }}>
                            <Ionicons
                                name="musical-notes-outline"
                                size={64}
                                color="#666"
                            />
                            <Text
                                style={{
                                    color: "#888",
                                    marginTop: 16,
                                    fontSize: 16,
                                }}
                            >
                                {isUserPlaylist
                                    ? "Chưa có bài hát nào"
                                    : "Không tìm thấy bài hát"}
                            </Text>
                        </View>
                    ) : (
                        albumSongs.map((song) => (
                            <SongItem
                                key={song.id}
                                item={song}
                                onMenuPress={() => handleSongMenuPress(song)}
                            />
                        ))
                    )}
                    <View style={{ height: 20 }} />
                </ScrollView>
            </View>

            <TrackMenuModal
                visible={menuVisible}
                track={selectedTrack}
                onClose={() => setMenuVisible(false)}
            />
        </SafeAreaView>
    );
}
