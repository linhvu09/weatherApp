import { HorizontalPlaylistList } from "@/components/home/recommended-songs/HorizontalPlaylistList";
import {
    type APIBasedPlaylistInfo,
    type APIBasedSong,
} from "@/components/home/recommended-songs/RecommendedPlaylistCard";
import TrackMenuModal from "@/components/song/TrackMenuModal";
import { recommendedPlaylistIdsByCategory } from "@/data/recommendedPlaylistIds";
import { authService } from "@/services/auth/auth.service";
import { playlistService } from "@/services/playlist/playlist.service";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Modal,
    Platform,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

interface RecommendedSongsProps {
    category: string;
}

export default function RecommendedSongs({ category }: RecommendedSongsProps) {
    const [playlists, setPlaylists] = useState<APIBasedPlaylistInfo[]>([]);
    const [loading, setLoading] = useState(true);
    const [followedPlaylists, setFollowedPlaylists] = useState<Set<string>>(
        new Set(),
    );
    const [selectedTrack, setSelectedTrack] = useState<any>(null);
    const [menuVisible, setMenuVisible] = useState(false);
    const [showPlaylistMenu, setShowPlaylistMenu] = useState(false);
    const [selectedPlaylistId, setSelectedPlaylistId] = useState<string>("");

    useEffect(() => {
        const loadFollowStatus = async () => {
            const followedSet = new Set<string>();
            for (const playlist of playlists) {
                const status = await playlistService.checkFollowStatus(
                    playlist.playlistId,
                );
                if (status) {
                    followedSet.add(playlist.playlistId);
                }
            }
            setFollowedPlaylists(followedSet);
        };

        if (playlists.length > 0) {
            loadFollowStatus();
        }

        const unsubscribe = playlistService.addFollowChangeListener(
            (changedPlaylistId, newStatus) => {
                setFollowedPlaylists((prev) => {
                    const newSet = new Set(prev);
                    if (newStatus) {
                        newSet.add(changedPlaylistId);
                    } else {
                        newSet.delete(changedPlaylistId);
                    }
                    return newSet;
                });
            },
        );

        return () => {
            unsubscribe();
        };
    }, [playlists]);

    const handleSongMenuPress = useCallback((song: APIBasedSong) => {
        setSelectedTrack({
            id: song.id,
            name: song.title,
            artists: [{ name: song.artistName }],
            album: { images: [{ url: song.imageUrl }] },
            duration_ms: song.duration,
        });
        setMenuVisible(true);
    }, []);

    const handleFollowToggle = useCallback(
        async (
            playlistId: string,
            playlistData: { name: string; imageUrl: string },
        ) => {
            try {
                const userId = await authService.getCurrentUserId();

                if (!userId) {
                    Alert.alert(
                        "Yêu cầu đăng nhập",
                        "Bạn cần đăng nhập để theo dõi playlist này",
                    );
                    return;
                }

                const newStatus = await playlistService.toggleFollow(
                    playlistId,
                    playlistData,
                );

                setFollowedPlaylists((prev) => {
                    const newSet = new Set(prev);
                    if (newStatus) {
                        newSet.add(playlistId);
                    } else {
                        newSet.delete(playlistId);
                    }
                    return newSet;
                });

                if (newStatus && Platform.OS === "ios") {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                }
            } catch (error) {
                console.error("Follow error:", error);
                Alert.alert("Lỗi", "Có lỗi xảy ra khi thực hiện thao tác");
            }
        },
        [],
    );

    const handlePlaylistMenuPress = useCallback((playlistId: string) => {
        setSelectedPlaylistId(playlistId);
        setShowPlaylistMenu(true);
    }, []);

    const handleSharePlaylist = useCallback(() => {
        setShowPlaylistMenu(false);
        Alert.alert("Chia sẻ", "Chức năng chia sẻ đang được phát triển");
    }, []);

    useEffect(() => {
        const playlistIds = recommendedPlaylistIdsByCategory[category] || [];

        const fetchPlaylists = async () => {
            if (playlistIds.length === 0) {
                setLoading(false);
                return;
            }

            const results = await Promise.all(
                playlistIds.map(async (playlistId) => {
                    try {
                        const { tracks, total } =
                            await playlistService.getPlaylistTracksWithTotal(
                                playlistId,
                                4,
                            );

                        const info =
                            await playlistService.getPlaylistInfo(playlistId);

                        return {
                            playlistId,
                            title: info.name,
                            imageUrl: info.imageUrl,
                            songCount: total,
                            tracks: tracks.map((track) => ({
                                id: track.id,
                                title: track.title,
                                artistName: track.artistName,
                                imageUrl: track.imageUrl,
                                duration: track.duration,
                            })),
                        } as APIBasedPlaylistInfo;
                    } catch (err) {
                        console.error(
                            "Error fetching playlist:",
                            playlistId,
                            err,
                        );
                        return null;
                    }
                }),
            );

            const valid = results.filter(
                (p): p is APIBasedPlaylistInfo =>
                    p !== null && p.title !== null,
            );

            setPlaylists(valid);
            setLoading(false);
        };

        fetchPlaylists();
    }, [category]);

    if (loading) {
        return (
            <View
                className="flex-1 justify-center items-center"
                style={{ paddingTop: 50 }}
            >
                <ActivityIndicator size="large" color="#1DB954" />
                <Text className="text-gray-400 text-lg px-4 mt-3">
                    Đang tải danh sách phát ...
                </Text>
            </View>
        );
    }

    return (
        <>
            <ScrollView className="flex-1 pt-4 pl-2">
                <Text
                    className="text-white font-extrabold mb-6 px-4"
                    style={{ fontSize: 24 }}
                >
                    Gợi ý cho bạn
                </Text>

                <HorizontalPlaylistList
                    data={playlists}
                    category={category}
                    onSongMenuPress={handleSongMenuPress}
                    onFollowToggle={handleFollowToggle}
                    onPlaylistMenuPress={handlePlaylistMenuPress}
                    followedPlaylists={followedPlaylists}
                />
            </ScrollView>

            <TrackMenuModal
                visible={menuVisible}
                track={selectedTrack}
                onClose={() => setMenuVisible(false)}
            />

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

                        <View style={{ paddingHorizontal: 12, paddingTop: 8 }}>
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
        </>
    );
}
