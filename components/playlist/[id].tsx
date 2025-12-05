import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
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
import { authService } from "@/services/auth/auth.service";
import { playlistService } from "@/services/playlist/playlist.service";
import { SimplifiedTrack } from "@/types/playlist";

const SongItem = ({ item }: { item: SimplifiedTrack }) => {
    const handleTrackPress = () => {};
    const handleMenuPress = () => {};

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
                            fontWeight: "700",
                        }}
                        numberOfLines={1}
                    >
                        {item.title}
                    </Text>

                    <Text
                        style={{
                            color: "rgba(255,255,255,0.6)",
                            fontSize: 12,
                            marginTop: 4,
                        }}
                        numberOfLines={1}
                    >
                        {item.artistName}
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

export default function PlaylistDetailScreen() {
    const params = useLocalSearchParams();
    const { albumTitle, subtitle, image, playlistId, type } = params;

    const [albumSongs, setAlbumSongs] = useState<SimplifiedTrack[]>([]);
    const [totalDuration, setTotalDuration] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isUserPlaylist, setIsUserPlaylist] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isFollowing, setIsFollowing] = useState(false);
    const [isFollowLoading, setIsFollowLoading] = useState(false);

    useEffect(() => {
        const fetchPlaylistSongs = async () => {
            if (!playlistId || Array.isArray(playlistId)) {
                setError("Lỗi: Không tìm thấy ID Playlist.");
                setIsLoading(false);
                return;
            }

            try {
                const isMongoId = /^[0-9a-fA-F]{24}$/.test(
                    playlistId as string,
                );

                if (isMongoId) {
                    const playlistData =
                        await playlistService.getPlaylistByIdFromBackend(
                            playlistId as string,
                        );

                    if (playlistData) {
                        // ✅ Check if current user is the owner
                        const currentUserId =
                            await authService.getCurrentUserId();

                        // Get owner ID - support both string and object
                        let ownerId: string | null = null;
                        if (typeof playlistData.owner === "string") {
                            ownerId = playlistData.owner;
                        } else if (
                            playlistData.owner &&
                            typeof playlistData.owner === "object"
                        ) {
                            ownerId =
                                (playlistData.owner as any)._id ||
                                (playlistData.owner as any).id;
                        }

                        console.log("🔍 Current User ID:", currentUserId);
                        console.log("🔍 Playlist Owner ID:", ownerId);

                        const isOwner = currentUserId === ownerId;
                        setIsUserPlaylist(isOwner);
                        console.log("🔍 Is User Playlist:", isOwner);

                        if (playlistData.songs) {
                            const tracks: SimplifiedTrack[] =
                                playlistData.songs.map(
                                    (song: any, index: number) => ({
                                        id: song._id || `song-${index}`,
                                        title:
                                            song.title ||
                                            song.name ||
                                            "Unknown",
                                        artistName:
                                            song.artist || "Unknown Artist",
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

                        // ✅ Check follow status from AsyncStorage
                        const followStatus =
                            await playlistService.checkFollowStatus(
                                playlistId as string,
                            );
                        setIsFollowing(followStatus);
                        console.log("💚 Follow Status:", followStatus);
                    }
                } else if (type === "album") {
                    // Spotify album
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
                    // Spotify playlist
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
            "Xóa Playlist",
            `Bạn có chắc muốn xóa "${albumTitle}"? Hành động này không thể hoàn tác.`,
            [
                {
                    text: "Hủy",
                    style: "cancel",
                },
                {
                    text: "Xóa",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            setIsDeleting(true);
                            await playlistService.deletePlaylist(
                                playlistId as string,
                            );
                            Alert.alert("Thành công", "Playlist đã được xóa", [
                                {
                                    text: "OK",
                                    onPress: () => router.back(),
                                },
                            ]);
                        } catch (error) {
                            console.error("Error deleting playlist:", error);
                            Alert.alert("Lỗi", "Không thể xóa playlist");
                        } finally {
                            setIsDeleting(false);
                        }
                    },
                },
            ],
        );
    };

    const handleFollowToggle = async () => {
        console.log("🎯 handleFollowToggle called");
        console.log("📌 playlistId:", playlistId);
        console.log("📌 type:", type);

        if (!playlistId) {
            Alert.alert("Lỗi", "Không tìm thấy ID playlist");
            return;
        }

        const isMongoId = /^[0-9a-fA-F]{24}$/.test(playlistId as string);
        const isSpotifyId = /^[0-9A-Za-z]{22}$/.test(playlistId as string);

        console.log("🔍 isMongoId:", isMongoId);
        console.log("🔍 isSpotifyId:", isSpotifyId);

        if (isUserPlaylist) {
            console.log("Cannot follow your own playlist");
            Alert.alert(
                "Không thể thực hiện",
                "Bạn không thể follow playlist của chính mình!",
            );
            return;
        }

        try {
            console.log("Processing backend playlist follow/unfollow");
            setIsFollowLoading(true);

            const playlistData = {
                name: albumTitle as string,
                imageUrl: image as string,
            };

            console.log(" Playlist data:", playlistData);

            const newFollowStatus = await playlistService.toggleFollow(
                playlistId as string,
                playlistData,
            );

            console.log("New follow status:", newFollowStatus);

            setIsFollowing(newFollowStatus);

            Alert.alert(
                "Thành công",
                newFollowStatus
                    ? "Đã theo dõi playlist"
                    : "Đã bỏ theo dõi playlist",
            );
        } catch (error) {
            console.error("Error toggling follow:", error);
            Alert.alert("Lỗi", "Có lỗi xảy ra");
        } finally {
            setIsFollowLoading(false);
        }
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
                        {isUserPlaylist ? (
                            // Playlist của user - hiện cả Delete và Follow
                            <>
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

                                <TouchableOpacity
                                    onPress={handleFollowToggle}
                                    disabled={isFollowLoading}
                                >
                                    <Ionicons
                                        name={
                                            isFollowing
                                                ? "heart"
                                                : "heart-outline"
                                        }
                                        size={28}
                                        color={
                                            isFollowing ? "#1DB954" : "white"
                                        }
                                    />
                                </TouchableOpacity>
                            </>
                        ) : (
                            <TouchableOpacity
                                onPress={handleFollowToggle}
                                disabled={isFollowLoading}
                            >
                                <Ionicons
                                    name={
                                        isFollowing ? "heart" : "heart-outline"
                                    }
                                    size={28}
                                    color={isFollowing ? "#1DB954" : "white"}
                                />
                            </TouchableOpacity>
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
                            <SongItem key={song.id} item={song} />
                        ))
                    )}
                    <View style={{ height: 20 }} />
                </ScrollView>
            </View>
        </SafeAreaView>
    );
}
