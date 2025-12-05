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

import TrackMenuModal from "@/components/ui/TrackMenuModal";
import { formatDurationToHMS } from "@/data/formatTime";
import { albumService } from "@/services/album/album.service";
import { authService } from "@/services/auth/auth.service";
import { playlistService } from "@/services/playlist/playlist.service";
import { SimplifiedTrack } from "@/types/playlist";
import SongItem from "./songItem";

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
                const isMongoId = /^[0-9a-fA-F]{24}$/.test(
                    playlistId as string,
                );

                if (isMongoId) {
                    const [playlistData, currentUserId, followStatus] =
                        await Promise.all([
                            playlistService.getPlaylistByIdFromBackend(
                                playlistId as string,
                            ),
                            authService.getCurrentUserId(),
                            playlistService.checkFollowStatus(
                                playlistId as string,
                            ),
                        ]);

                    if (playlistData) {
                        const ownerId =
                            typeof playlistData.owner === "string"
                                ? playlistData.owner
                                : (playlistData.owner as any)?._id ||
                                  (playlistData.owner as any)?.id;

                        setIsUserPlaylist(currentUserId === ownerId);
                        setIsFollowing(followStatus);

                        if (playlistData.songs?.length) {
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
                            setTotalDuration(
                                tracks.reduce((sum, t) => sum + t.duration, 0),
                            );
                        } else {
                            setAlbumSongs([]);
                            setTotalDuration(0);
                        }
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
                    setTotalDuration(
                        simplifiedTracks.reduce(
                            (sum, t) => sum + t.duration,
                            0,
                        ),
                    );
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
            } catch (err) {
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
                { text: "Hủy", style: "cancel" },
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
                                { text: "OK", onPress: () => router.back() },
                            ]);
                        } catch (error) {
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
        if (!playlistId) {
            Alert.alert("Lỗi", "Không tìm thấy ID playlist");
            return;
        }

        if (isUserPlaylist) {
            Alert.alert(
                "Không thể thực hiện",
                "Bạn không thể follow playlist của chính mình!",
            );
            return;
        }

        // Kiểm tra đăng nhập trước khi follow
        try {
            const userId = await authService.getCurrentUserId();

            if (!userId) {
                Alert.alert(
                    "Yêu cầu đăng nhập",
                    "Bạn cần đăng nhập để theo dõi playlist này",
                    [
                        { text: "Hủy", style: "cancel" },
                        {
                            text: "Đăng nhập",
                            onPress: () => router.push("/auth/welcome"),
                        },
                    ],
                );
                return;
            }

            setIsFollowLoading(true);

            const playlistData = {
                name: albumTitle as string,
                imageUrl: image as string,
            };

            const newFollowStatus = await playlistService.toggleFollow(
                playlistId as string,
                playlistData,
            );

            setIsFollowing(newFollowStatus);

            Alert.alert(
                "Thành công",
                newFollowStatus
                    ? "Đã theo dõi playlist"
                    : "Đã bỏ theo dõi playlist",
            );
        } catch (error) {
            Alert.alert("Lỗi", "Có lỗi xảy ra");
        } finally {
            setIsFollowLoading(false);
        }
    };

    const handleSongMenuPress = (song: SimplifiedTrack) => {
        setSelectedTrack({
            id: song.id,
            name: song.title,
            artists: [{ name: song.artistName }],
            album: { images: [{ url: song.imageUrl }] },
            duration_ms: song.duration,
            preview_url: null,
            uri: null,
        });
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
                        style={{ width: "100%", height: 260 }}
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
                            }}
                        >
                            {subtitle}
                        </Text>
                        <Text
                            style={{
                                color: "white",
                                fontSize: 28,
                                fontWeight: "800",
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
                    <Text style={{ color: "#aaa", fontSize: 14 }}>
                        {formattedDuration}
                    </Text>

                    <View
                        style={{
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 6,
                        }}
                    >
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
