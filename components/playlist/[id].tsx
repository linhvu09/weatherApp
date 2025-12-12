import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    Modal,
    Platform,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import Animated, {
    Extrapolate,
    interpolate,
    useAnimatedScrollHandler,
    useAnimatedStyle,
    useSharedValue,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { AddSongModal } from "@/components/playlist/AddSongModal";
import { PlaylistFormModal } from "@/components/playlist/PlaylistFormModal";
import SongItem from "@/components/song/songItem";
import TrackMenuModal from "@/components/song/TrackMenuModal";
import { usePlayer } from "@/contexts/PlayerContext";
import { getBackendTrackId } from "@/data/trackMapping";
import { albumService } from "@/services/album/album.service";
import { authService } from "@/services/auth/auth.service";
import { playlistService } from "@/services/playlist/playlist.service";
import { trackService } from "@/services/track/track.service";
import { SimplifiedTrack } from "@/types/playlist";
import { formatDurationToHMS } from "@/utils/formatTime";

export default function PlaylistDetailScreen() {
    const params = useLocalSearchParams();
    const { albumTitle, subtitle, image, playlistId, type } = params;
    const {
        playTrack,
        playTrackWithContext,
        setPlayerContext,
        currentTrack,
        isPlaying,
    } = usePlayer();

    const scrollY = useSharedValue(0);
    const SCROLL_THRESHOLD = 180;

    const [albumSongs, setAlbumSongs] = useState<SimplifiedTrack[]>([]);
    const [totalDuration, setTotalDuration] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isUserPlaylist, setIsUserPlaylist] = useState(false);
    const [isFollowing, setIsFollowing] = useState(false);
    const [isFollowLoading, setIsFollowLoading] = useState(false);
    const [selectedTrack, setSelectedTrack] = useState<any>(null);
    const [menuVisible, setMenuVisible] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showAddSongModal, setShowAddSongModal] = useState(false);
    const [showPlaylistMenu, setShowPlaylistMenu] = useState(false);
    const [playlistName, setPlaylistName] = useState(albumTitle as string);

    const isValidPlaylistId = useMemo(() => {
        if (!playlistId || Array.isArray(playlistId)) return false;
        return /^[0-9a-fA-F]{24}$/.test(playlistId as string);
    }, [playlistId]);

    const fetchMongoPlaylist = useCallback(async () => {
        const [playlistData, currentUserId, followStatus] = await Promise.all([
            playlistService.getPlaylistByIdFromBackend(playlistId as string),
            authService.getCurrentUserId(),
            playlistService.checkFollowStatus(playlistId as string),
        ]);

        if (!playlistData) return;

        const ownerId =
            typeof playlistData.owner === "string"
                ? playlistData.owner
                : (playlistData.owner as any)._id;

        const isOwner = currentUserId === ownerId;
        setIsUserPlaylist(isOwner);
        setPlaylistName(playlistData.name);
        setIsFollowing(isOwner ? false : followStatus);

        if (playlistData.songs?.length) {
            const tracks = playlistData.songs.map(
                (song: any, index: number) => ({
                    id: `${song.songId || song._id || "song"}-${index}`,
                    originalId: song.songId || song._id,
                    title: song.title || song.name || "Unknown",
                    artistName: Array.isArray(song.artists)
                        ? song.artists.join(", ")
                        : song.artist || "Unknown Artist",
                    imageUrl:
                        song.coverImage ||
                        song.coverUrl ||
                        song.image_url ||
                        "https://picsum.photos/200/200",
                    duration: song.duration || 180000,
                    preview_url:
                        song.preview_url ||
                        "https://res.cloudinary.com/dhgztug57/video/upload/v1763560146/convert1s.com--xu%C3%A2n-H%C6%B0-kh%C3%B4ng-Kha-EP-t%C3%ACnh_voy6d5.mp3",
                }),
            );
            console.log(tracks);

            setAlbumSongs(tracks);
            setTotalDuration(tracks.reduce((s, t) => s + t.duration, 0));
        } else {
            setAlbumSongs([]);
            setTotalDuration(0);
        }
    }, [playlistId]);

    const fetchAlbum = useCallback(async () => {
        setIsUserPlaylist(false);
        const albumTracks = await albumService.getAlbumTracks(
            playlistId as string,
        );

        const simplifiedTracks = albumTracks.map(
            (track: any, index: number) => ({
                id: `${track.id || "unknown"}-${index}`,
                originalId: track.id,
                title: track.name || track.title || "Unknown",
                artistName: track.artists
                    ? track.artists.map((a: any) => a.name).join(", ")
                    : "Unknown Artist",
                imageUrl:
                    track.album?.images?.[0]?.url ||
                    "https://picsum.photos/200/200",
                duration: track.duration_ms || 180000,
                preview_url: track.preview_url || null,
            }),
        );

        setAlbumSongs(simplifiedTracks);
        setTotalDuration(
            simplifiedTracks.reduce((sum, t) => sum + t.duration, 0),
        );
    }, [playlistId]);

    const fetchLocalPlaylist = useCallback(async () => {
        setIsUserPlaylist(false);
        const trackData = await playlistService.getPlaylistTracksWithTotal(
            playlistId as string,
        );
        setAlbumSongs(trackData.tracks);
        setTotalDuration(trackData.totalDuration);
    }, [playlistId]);

    const fetchPlaylistSongs = useCallback(async () => {
        if (!playlistId || Array.isArray(playlistId)) {
            setError("Lỗi: Không tìm thấy ID Playlist.");
            setIsLoading(false);
            return;
        }

        try {
            if (isValidPlaylistId) {
                await fetchMongoPlaylist();
            } else if (type === "album") {
                await fetchAlbum();
            } else {
                await fetchLocalPlaylist();
            }

            setError(null);
        } catch {
            setError("Không thể tải dữ liệu bài hát.");
        } finally {
            setIsLoading(false);
        }
    }, [
        playlistId,
        type,
        isValidPlaylistId,
        fetchMongoPlaylist,
        fetchAlbum,
        fetchLocalPlaylist,
    ]);

    useEffect(() => {
        fetchPlaylistSongs();
    }, [fetchPlaylistSongs]);

    useEffect(() => {
        if (albumSongs.length > 0) {
            const albumContext = albumSongs.map((s) => {
                const sId = (s as any).originalId || s.id.split("-")[0];
                return {
                    id: sId,
                    name: s.title,
                    artists: [{ id: "", name: s.artistName }],
                    album: {
                        id: "",
                        name: (albumTitle as string) || "Unknown Album",
                        images: [
                            {
                                url:
                                    s.imageUrl ||
                                    "https://picsum.photos/200/200",
                                height: 300,
                                width: 300,
                            },
                        ],
                    },
                    duration_ms: s.duration,
                    preview_url: s.preview_url || undefined,
                    uri: `spotify:track:${sId}`,
                };
            });
            setPlayerContext(albumContext);
        }
    }, [albumSongs, albumTitle, setPlayerContext]);

    useEffect(() => {
        if (!playlistId || Array.isArray(playlistId)) return;

        const currentPlaylistId = playlistId as string;

        const checkFollowStatus = async () => {
            if (!isUserPlaylist) {
                const status =
                    await playlistService.checkFollowStatus(currentPlaylistId);
                setIsFollowing(status);
            }
        };

        checkFollowStatus();

        const unsubscribe = playlistService.addFollowChangeListener(
            (changedPlaylistId, newStatus) => {
                if (changedPlaylistId === currentPlaylistId) {
                    setIsFollowing(newStatus);
                }
            },
        );

        return () => {
            unsubscribe();
        };
    }, [playlistId, isUserPlaylist]);

    const handleEditPlaylist = useCallback(() => {
        setShowPlaylistMenu(false);
        if (!isUserPlaylist) {
            Alert.alert(
                "Không thể chỉnh sửa",
                "Bạn chỉ có thể chỉnh sửa playlist của mình",
            );
            return;
        }
        setShowEditModal(true);
    }, [isUserPlaylist]);

    const handleSharePlaylist = useCallback(() => {
        setShowPlaylistMenu(false);
        Alert.alert("Chia sẻ", "Chức năng chia sẻ đang được phát triển");
    }, []);

    const handlePlaylistUpdated = useCallback(() => {
        fetchPlaylistSongs();
        setShowEditModal(false);
    }, [fetchPlaylistSongs]);

    const handleAddSongSuccess = useCallback(() => {
        fetchPlaylistSongs();
        setShowAddSongModal(false);
    }, [fetchPlaylistSongs]);

    const handleFollowToggle = useCallback(async () => {
        if (!playlistId) {
            Alert.alert("Lỗi", "Không tìm thấy ID playlist");
            return;
        }

        if (isUserPlaylist) {
            Alert.alert(
                "Không thể thực hiện",
                "Bạn không thể theo dõi playlist của chính mình!",
            );
            return;
        }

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
                name: playlistName,
                imageUrl: image as string,
            };

            const newStatus = await playlistService.toggleFollow(
                playlistId as string,
                playlistData,
            );

            setIsFollowing(newStatus);

            if (newStatus && Platform.OS === "ios") {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }

            Alert.alert(
                "Thành công",
                newStatus ? "Đã theo dõi playlist" : "Đã bỏ theo dõi playlist",
            );
        } catch (error) {
            console.error("Follow error:", error);
            Alert.alert("Lỗi", "Có lỗi xảy ra khi thực hiện thao tác");
        } finally {
            setIsFollowLoading(false);
        }
    }, [playlistId, playlistName, image, isUserPlaylist]);

    const handleSongPress = useCallback(
        async (song: SimplifiedTrack) => {
            try {
                const actualId =
                    (song as any).originalId || song.id.split("-")[0];

                const trackForPlayer = {
                    id: actualId,
                    name: song.title,
                    artists: [{ id: "", name: song.artistName }],
                    album: {
                        id: "",
                        name: (albumTitle as string) || "Unknown Album",
                        images: [
                            {
                                url:
                                    song.imageUrl ||
                                    "https://picsum.photos/200/200",
                                height: 300,
                                width: 300,
                            },
                        ],
                    },
                    duration_ms: song.duration,
                    preview_url: song.preview_url || undefined,
                    uri: `spotify:track:${actualId}`,
                };
                console.log(trackForPlayer);

                if (!trackForPlayer.preview_url) {
                    try {
                        const backendId = getBackendTrackId(actualId);
                        const trackData =
                            await trackService.getTrackById(backendId);
                        if (trackData.preview_url) {
                            trackForPlayer.preview_url = trackData.preview_url;
                        }
                    } catch {}
                }

                if (!trackForPlayer.preview_url) {
                    Alert.alert(
                        "Thông báo",
                        "Bài hát này chưa có link phát nhạc",
                    );
                    return;
                }

                // Context đã được set sẵn trong useEffect, chỉ cần playTrack
                console.log("handleSongPress - calling playTrack only");
                await playTrack(trackForPlayer);

                setTimeout(() => {
                    router.push({
                        pathname: "/player/[id]",
                        params: { id: song.id },
                    });
                }, 100);
            } catch (error) {
                console.error("Lỗi khi phát nhạc:", error);
                Alert.alert(
                    "Lỗi",
                    "Không thể phát bài hát này: " + (error as Error).message,
                );
            }
        },
        [albumTitle, playTrack],
    );

    const handleSongMenuPress = useCallback((song: SimplifiedTrack) => {
        const actualId = (song as any).originalId || song.id.split("-")[0];
        setSelectedTrack({
            id: actualId,
            name: song.title,
            artists: [{ name: song.artistName }],
            album: { images: [{ url: song.imageUrl }] },
            duration_ms: song.duration,
        });
        setMenuVisible(true);
    }, []);

    const handleRemoveSong = useCallback(
        async (songId: string) => {
            if (!isUserPlaylist) {
                Alert.alert("Lỗi", "Bạn không thể xóa bài hát từ playlist này");
                return;
            }

            Alert.alert(
                "Xác nhận",
                "Bạn có chắc muốn xóa bài hát này khỏi playlist?",
                [
                    { text: "Hủy", style: "cancel" },
                    {
                        text: "Xóa",
                        style: "destructive",
                        onPress: async () => {
                            try {
                                await playlistService.removeSongFromPlaylist(
                                    playlistId as string,
                                    songId,
                                );
                                Alert.alert(
                                    "Thành công",
                                    "Đã xóa bài hát khỏi playlist",
                                );
                                fetchPlaylistSongs();
                            } catch (error: any) {
                                Alert.alert(
                                    "Lỗi",
                                    error.message || "Không thể xóa bài hát",
                                );
                            }
                        },
                    },
                ],
            );
        },
        [isUserPlaylist, playlistId, fetchPlaylistSongs],
    );

    const handlePlayAll = useCallback(async () => {
        if (albumSongs.length === 0) {
            Alert.alert("Thông báo", "Không có bài hát để phát");
            return;
        }

        // Phát bài đầu tiên, context đã được set sẵn trong useEffect
        await handleSongPress(albumSongs[0]);
    }, [albumSongs, handleSongPress]);

    const formattedDuration = useMemo(
        () => formatDurationToHMS(totalDuration),
        [totalDuration],
    );

    const scrollHandler = useAnimatedScrollHandler({
        onScroll: (event) => {
            scrollY.value = event.contentOffset.y;
        },
    });

    const headerSubtitleStyle = useAnimatedStyle(() => {
        const opacity = interpolate(
            scrollY.value,
            [SCROLL_THRESHOLD * 0.5, SCROLL_THRESHOLD * 0.7],
            [1, 0],
            Extrapolate.CLAMP,
        );

        return {
            opacity,
        };
    });

    const headerPlaylistNameStyle = useAnimatedStyle(() => {
        const opacity = interpolate(
            scrollY.value,
            [SCROLL_THRESHOLD * 0.5, SCROLL_THRESHOLD * 0.7],
            [0, 1],
            Extrapolate.CLAMP,
        );

        return {
            opacity,
        };
    });

    const playlistNameAnimatedStyle = useAnimatedStyle(() => {
        const translateY = interpolate(
            scrollY.value,
            [0, SCROLL_THRESHOLD],
            [0, -240],
            Extrapolate.CLAMP,
        );

        const opacity = interpolate(
            scrollY.value,
            [SCROLL_THRESHOLD * 0.8, SCROLL_THRESHOLD],
            [1, 0],
            Extrapolate.CLAMP,
        );

        return {
            transform: [{ translateY }],
            opacity,
        };
    });

    const bannerContentAnimatedStyle = useAnimatedStyle(() => {
        const opacity = interpolate(
            scrollY.value,
            [0, SCROLL_THRESHOLD * 0.5],
            [1, 0],
            Extrapolate.CLAMP,
        );

        return {
            opacity,
        };
    });

    const imageAnimatedStyle = useAnimatedStyle(() => {
        const scale = interpolate(
            scrollY.value,
            [0, SCROLL_THRESHOLD],
            [1, 0.6],
            Extrapolate.CLAMP,
        );

        const opacity = interpolate(
            scrollY.value,
            [0, SCROLL_THRESHOLD * 0.7],
            [1, 0],
            Extrapolate.CLAMP,
        );

        return {
            transform: [{ scale }],
            opacity,
        };
    });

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

    return (
        <SafeAreaView style={{ flex: 1 }} edges={["bottom", "top"]}>
            {/* Fixed Header */}
            <View
                style={{
                    paddingHorizontal: 24,
                    paddingTop: 16,
                    paddingBottom: 12,
                }}
            >
                <View
                    style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                    }}
                >
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 h-10 items-center justify-center rounded-full bg-neutral-900"
                    >
                        <Ionicons name="chevron-back" size={24} color="#fff" />
                    </TouchableOpacity>
                    <View
                        style={{
                            flex: 1,
                            alignItems: "center",
                            position: "relative",
                            marginHorizontal: 16,
                        }}
                    >
                        <Animated.Text
                            style={[
                                {
                                    color: "white",
                                    fontSize: 20,
                                    fontWeight: "700",
                                },
                                headerSubtitleStyle,
                            ]}
                            className="text-white text-xl font-bold"
                        >
                            {subtitle}
                        </Animated.Text>
                        <Animated.Text
                            style={[
                                {
                                    position: "absolute",
                                    color: "white",
                                    fontSize: 20,
                                    fontWeight: "700",
                                    paddingHorizontal: 8,
                                },
                                headerPlaylistNameStyle,
                            ]}
                            numberOfLines={1}
                        >
                            {playlistName}
                        </Animated.Text>
                    </View>
                    <View style={{ width: 10 }} />
                </View>
            </View>

            {/* Scrollable Content */}
            <Animated.ScrollView
                onScroll={scrollHandler}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
            >
                {/* Banner */}
                <View
                    style={{
                        paddingHorizontal: 24,
                        paddingTop: 8,
                        paddingBottom: 8,
                    }}
                >
                    <View
                        style={{
                            flexDirection: "row",
                            marginTop: 4,
                            height: 140,
                            alignItems: "stretch",
                        }}
                    >
                        <Animated.View
                            style={[{ width: 140 }, imageAnimatedStyle]}
                        >
                            <Image
                                source={{ uri: image as string }}
                                style={{
                                    width: "100%",
                                    height: "100%",
                                    borderRadius: 16,
                                }}
                                resizeMode="cover"
                            />
                        </Animated.View>

                        <View
                            style={{
                                flex: 1,
                                marginLeft: 16,
                                justifyContent: "space-between",
                            }}
                        >
                            <View>
                                <Animated.Text
                                    style={[
                                        {
                                            color: "#aaa",
                                            fontSize: 13,
                                            fontWeight: "500",
                                        },
                                        bannerContentAnimatedStyle,
                                    ]}
                                >
                                    {isUserPlaylist
                                        ? "PLAYLIST CỦA BẠN"
                                        : type === "album"
                                          ? "ALBUM"
                                          : "PLAYLIST"}
                                </Animated.Text>

                                <Animated.Text
                                    style={[
                                        {
                                            color: "white",
                                            fontSize: 18,
                                            fontWeight: "800",
                                            marginTop: 8,
                                        },
                                        playlistNameAnimatedStyle,
                                    ]}
                                    numberOfLines={2}
                                >
                                    {playlistName}
                                </Animated.Text>

                                <Animated.Text
                                    style={[
                                        {
                                            color: "#aaa",
                                            fontSize: 13,
                                            marginTop: 8,
                                        },
                                        bannerContentAnimatedStyle,
                                    ]}
                                >
                                    {formattedDuration}
                                </Animated.Text>
                            </View>

                            <Animated.View
                                style={[
                                    {
                                        flexDirection: "row",
                                        alignItems: "center",
                                        gap: 8,
                                    },
                                    bannerContentAnimatedStyle,
                                ]}
                            >
                                {!isUserPlaylist && (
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
                                                isFollowing
                                                    ? "#1DB954"
                                                    : "white"
                                            }
                                        />
                                    </TouchableOpacity>
                                )}

                                <TouchableOpacity
                                    onPress={() => setShowPlaylistMenu(true)}
                                >
                                    <Ionicons
                                        name="ellipsis-vertical"
                                        size={26}
                                        color="white"
                                    />
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={{
                                        marginLeft: "auto",
                                        backgroundColor: "#1DB954",
                                        borderRadius: 999,
                                        padding: 12,
                                    }}
                                    onPress={handlePlayAll}
                                >
                                    <Ionicons
                                        name="play"
                                        size={22}
                                        color="black"
                                    />
                                </TouchableOpacity>
                            </Animated.View>
                        </View>
                    </View>
                </View>
                <View style={{ marginTop: 10 }}>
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

                            {isUserPlaylist && (
                                <TouchableOpacity
                                    onPress={() => setShowAddSongModal(true)}
                                    style={{
                                        marginTop: 20,
                                        backgroundColor: "#1DB954",
                                        paddingHorizontal: 24,
                                        paddingVertical: 12,
                                        borderRadius: 24,
                                        flexDirection: "row",
                                        alignItems: "center",
                                    }}
                                >
                                    <Ionicons
                                        name="add"
                                        size={20}
                                        color="white"
                                    />
                                    <Text
                                        style={{
                                            color: "white",
                                            fontSize: 15,
                                            fontWeight: "700",
                                            marginLeft: 6,
                                        }}
                                    >
                                        Thêm bài hát
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    ) : (
                        <>
                            {isUserPlaylist && (
                                <TouchableOpacity
                                    onPress={() => setShowAddSongModal(true)}
                                    style={{
                                        flexDirection: "row",
                                        alignItems: "center",
                                        padding: 16,
                                        marginHorizontal: 16,
                                        marginBottom: 12,
                                        backgroundColor:
                                            "rgba(29, 185, 84, 0.1)",
                                        borderRadius: 8,
                                        borderWidth: 1,
                                        borderColor: "rgba(29, 185, 84, 0.3)",
                                        borderStyle: "dashed",
                                    }}
                                >
                                    <View
                                        style={{
                                            width: 40,
                                            height: 40,
                                            backgroundColor: "#1DB954",
                                            borderRadius: 20,
                                            justifyContent: "center",
                                            alignItems: "center",
                                            marginRight: 12,
                                        }}
                                    >
                                        <Ionicons
                                            name="add"
                                            size={24}
                                            color="white"
                                        />
                                    </View>
                                    <Text
                                        style={{
                                            color: "#1DB954",
                                            fontSize: 16,
                                            fontWeight: "700",
                                        }}
                                    >
                                        Thêm bài hát vào playlist
                                    </Text>
                                </TouchableOpacity>
                            )}

                            {albumSongs.map((song) => {
                                const songId =
                                    (song as any).originalId ||
                                    song.id.split("-")[0];
                                const isCurrentTrack =
                                    currentTrack?.id === songId;

                                return (
                                    <SongItem
                                        key={song.id}
                                        item={song}
                                        onPress={() => handleSongPress(song)}
                                        onMenuPress={() =>
                                            handleSongMenuPress(song)
                                        }
                                        isCurrentTrack={isCurrentTrack}
                                        isPlaying={isPlaying}
                                    />
                                );
                            })}
                        </>
                    )}
                    <View style={{ height: 120 }} />
                </View>
            </Animated.ScrollView>

            {/* Playlist Menu Modal - RÚT GỌN */}
            <Modal
                visible={showPlaylistMenu}
                transparent
                animationType="fade"
                onRequestClose={() => setShowPlaylistMenu(false)}
            >
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => setShowPlaylistMenu(false)}
                    style={{
                        flex: 1,
                        backgroundColor: "rgba(0,0,0,0.8)",
                        justifyContent: "flex-end",
                    }}
                >
                    <View
                        style={{
                            backgroundColor: "#1a1a1a",
                            borderTopLeftRadius: 20,
                            borderTopRightRadius: 20,
                            paddingBottom: 40,
                        }}
                    >
                        {/* Header */}
                        <View
                            style={{
                                padding: 20,
                                borderBottomWidth: 1,
                                borderBottomColor: "#333",
                            }}
                        >
                            <Text
                                style={{
                                    color: "white",
                                    fontSize: 18,
                                    fontWeight: "700",
                                }}
                            >
                                Tùy chọn
                            </Text>
                        </View>

                        {/* Menu Items */}
                        <View style={{ paddingHorizontal: 12, paddingTop: 8 }}>
                            {/* Chia sẻ */}
                            <TouchableOpacity
                                onPress={handleSharePlaylist}
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    padding: 16,
                                    borderRadius: 8,
                                }}
                            >
                                <View
                                    style={{
                                        width: 40,
                                        height: 40,
                                        backgroundColor:
                                            "rgba(59, 130, 246, 0.2)",
                                        borderRadius: 20,
                                        justifyContent: "center",
                                        alignItems: "center",
                                        marginRight: 16,
                                    }}
                                >
                                    <Ionicons
                                        name="share-social"
                                        size={20}
                                        color="#3b82f6"
                                    />
                                </View>
                                <Text
                                    style={{
                                        color: "white",
                                        fontSize: 16,
                                        fontWeight: "600",
                                    }}
                                >
                                    Chia sẻ
                                </Text>
                            </TouchableOpacity>

                            {isUserPlaylist && (
                                <TouchableOpacity
                                    onPress={handleEditPlaylist}
                                    style={{
                                        flexDirection: "row",
                                        alignItems: "center",
                                        padding: 16,
                                        borderRadius: 8,
                                    }}
                                >
                                    <View
                                        style={{
                                            width: 40,
                                            height: 40,
                                            backgroundColor:
                                                "rgba(29, 185, 84, 0.2)",
                                            borderRadius: 20,
                                            justifyContent: "center",
                                            alignItems: "center",
                                            marginRight: 16,
                                        }}
                                    >
                                        <Ionicons
                                            name="create-outline"
                                            size={20}
                                            color="#1DB954"
                                        />
                                    </View>
                                    <Text
                                        style={{
                                            color: "white",
                                            fontSize: 16,
                                            fontWeight: "600",
                                        }}
                                    >
                                        Chỉnh sửa
                                    </Text>
                                </TouchableOpacity>
                            )}

                            {/* Nút Đóng */}
                            <TouchableOpacity
                                onPress={() => setShowPlaylistMenu(false)}
                                style={{
                                    marginTop: 8,
                                    padding: 16,
                                    backgroundColor: "#333",
                                    borderRadius: 8,
                                    alignItems: "center",
                                }}
                            >
                                <Text
                                    style={{
                                        color: "white",
                                        fontSize: 16,
                                        fontWeight: "600",
                                    }}
                                >
                                    Đóng
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </TouchableOpacity>
            </Modal>

            <TrackMenuModal
                visible={menuVisible}
                track={selectedTrack}
                onClose={() => setMenuVisible(false)}
                onSuccess={fetchPlaylistSongs}
                customActions={
                    isUserPlaylist && selectedTrack
                        ? [
                              {
                                  icon: "trash-outline",
                                  label: "Xóa khỏi playlist",
                                  onPress: () =>
                                      handleRemoveSong(selectedTrack.id),
                                  color: "#ef4444",
                                  bgColor: "bg-red-500/10",
                              },
                          ]
                        : []
                }
            />

            {/* Modal Chỉnh Sửa Playlist */}
            <PlaylistFormModal
                visible={showEditModal}
                mode="edit"
                playlistId={playlistId as string}
                playlistName={playlistName}
                playlistImage={image as string}
                onClose={() => setShowEditModal(false)}
                onSuccess={handlePlaylistUpdated}
            />

            {/* Modal Thêm Bài Hát */}
            <AddSongModal
                visible={showAddSongModal}
                playlistId={playlistId as string}
                onClose={() => setShowAddSongModal(false)}
                onSuccess={handleAddSongSuccess}
            />

            <View style={{ height: 40 }} />
        </SafeAreaView>
    );
}
