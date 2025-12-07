import TrackMenuModal from "@/components/song/TrackMenuModal";
import { recommendedPlaylistIdsByCategory } from "@/data/recommendedPlaylistIds";
import { authService } from "@/services/auth/auth.service";
import { playlistService } from "@/services/playlist/playlist.service";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Heart, MoreVertical, Play } from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Image,
    ImageSourcePropType,
    Modal,
    Platform,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

interface APIBasedSong {
    id: string;
    title: string;
    artistName: string;
    imageUrl: string | null;
    duration: number;
}

interface APIBasedPlaylistInfo {
    playlistId: string;
    title: string | null;
    imageUrl: string | null;
    songCount: number;
    tracks: APIBasedSong[];
}

interface RecommendedSongsProps {
    category: string;
}

interface SongItemProps {
    title: string;
    artist: string;
    imageSource: { uri: string } | ImageSourcePropType;
    onPress?: () => void;
    onMenuPress?: () => void;
}

const SCREEN_WIDTH = Dimensions.get("window").width;

const SongItem = React.memo(function SongItem({
    title,
    artist,
    imageSource,
    onPress,
    onMenuPress,
}: SongItemProps) {
    return (
        <TouchableOpacity
            className="flex-row items-center py-1 h-16"
            onPress={onPress}
            activeOpacity={0.2}
        >
            <View className="flex-row items-center flex-1">
                <Image
                    source={imageSource}
                    className="w-11 h-11 rounded-sm mr-4"
                    resizeMode="cover"
                />
                <View className="flex-1">
                    <Text
                        className="text-white text-base font-medium"
                        numberOfLines={1}
                    >
                        {title}
                    </Text>
                    <Text className="text-gray-400 text-sm" numberOfLines={1}>
                        {artist}
                    </Text>
                </View>
            </View>

            <TouchableOpacity className="p-2 ml-2" onPress={onMenuPress}>
                <MoreVertical size={20} color="#9ca3af" />
            </TouchableOpacity>
        </TouchableOpacity>
    );
});

const PlaylistCard = React.memo(function PlaylistCard({
    playlistData,
    category,
    onSongMenuPress,
    onFollowToggle,
    onPlaylistMenuPress,
    isFollowing,
}: {
    playlistData: APIBasedPlaylistInfo;
    category: string;
    onSongMenuPress: (song: APIBasedSong) => void;
    onFollowToggle: (
        playlistId: string,
        playlistData: { name: string; imageUrl: string },
    ) => void;
    onPlaylistMenuPress: (playlistId: string) => void;
    isFollowing: boolean;
}) {
    const router = useRouter();

    const handleSeeAll = useCallback(() => {
        router.push({
            pathname: `/(tabs)/home/playlist/${playlistData.playlistId}` as any,
            params: {
                albumTitle: playlistData.title,
                subtitle: category,
                image: playlistData.imageUrl,
                playlistId: playlistData.playlistId,
            },
        });
    }, [router, playlistData, category]);

    const tracksToShow = useMemo(
        () => playlistData.tracks.slice(0, 4),
        [playlistData],
    );
    const placeholderCount = 4 - tracksToShow.length;

    const playlistImage = useMemo(
        () => ({
            uri: playlistData.imageUrl || "https://via.placeholder.com/400",
        }),
        [playlistData.imageUrl],
    );

    return (
        <LinearGradient
            colors={["#1f1f1f", "#1b1b1b", "#000000"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={{
                width: SCREEN_WIDTH * 0.75,
                borderRadius: 16,
                padding: 16,
                marginRight: 16,
            }}
        >
            <View className="flex-col justify-between">
                <View className="flex-row items-start justify-between mb-5">
                    <Image
                        source={playlistImage}
                        className="w-32 h-32 rounded-lg mr-4"
                        resizeMode="cover"
                    />

                    <View className="flex-1 h-32 justify-between">
                        <Text
                            className="text-white text-[20px] font-bold leading-7"
                            numberOfLines={2}
                        >
                            {playlistData.title || "Loading..."}
                        </Text>

                        <View className="flex-row items-center justify-between mt-2">
                            <View>
                                <Text className="text-gray-400 text-sm mb-2">
                                    {playlistData.songCount} bài hát
                                </Text>

                                <View className="flex-row items-center">
                                    <TouchableOpacity
                                        className="p-2"
                                        onPress={() =>
                                            onFollowToggle(
                                                playlistData.playlistId,
                                                {
                                                    name:
                                                        playlistData.title ||
                                                        "",
                                                    imageUrl:
                                                        playlistData.imageUrl ||
                                                        "",
                                                },
                                            )
                                        }
                                    >
                                        <Heart
                                            size={20}
                                            color={
                                                isFollowing
                                                    ? "#1DB954"
                                                    : "#9ca3af"
                                            }
                                            fill={
                                                isFollowing
                                                    ? "#1DB954"
                                                    : "transparent"
                                            }
                                        />
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        className="p-2 ml-1"
                                        onPress={() =>
                                            onPlaylistMenuPress(
                                                playlistData.playlistId,
                                            )
                                        }
                                    >
                                        <MoreVertical
                                            size={20}
                                            color="#9ca3af"
                                        />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <TouchableOpacity className="bg-[#1DB954] rounded-full p-3 shadow shadow-black/50">
                                <Play size={22} color="white" fill="white" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                <View className="mt-1">
                    {tracksToShow.map((song) => (
                        <SongItem
                            key={song.id}
                            title={song.title}
                            artist={song.artistName}
                            imageSource={{
                                uri:
                                    song.imageUrl ||
                                    "https://via.placeholder.com/100",
                            }}
                            onMenuPress={() => onSongMenuPress(song)}
                        />
                    ))}

                    {Array.from({ length: placeholderCount }).map((_, idx) => (
                        <View key={idx} className="h-16" />
                    ))}
                </View>

                <TouchableOpacity
                    className="mt-5 self-end bg-white px-5 py-2 rounded-full"
                    onPress={handleSeeAll}
                >
                    <Text className="text-black font-semibold">Xem tất cả</Text>
                </TouchableOpacity>
            </View>
        </LinearGradient>
    );
});

const HorizontalPlaylistList = React.memo(function HorizontalPlaylistList({
    data,
    category,
    onSongMenuPress,
    onFollowToggle,
    onPlaylistMenuPress,
    followedPlaylists,
}: {
    data: APIBasedPlaylistInfo[];
    category: string;
    onSongMenuPress: (song: APIBasedSong) => void;
    onFollowToggle: (
        playlistId: string,
        playlistData: { name: string; imageUrl: string },
    ) => void;
    onPlaylistMenuPress: (playlistId: string) => void;
    followedPlaylists: Set<string>;
}) {
    return (
        <View className="mb-6">
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="px-4"
            >
                {data.map((item) => (
                    <PlaylistCard
                        key={item.playlistId}
                        playlistData={item}
                        category={category}
                        onSongMenuPress={onSongMenuPress}
                        onFollowToggle={onFollowToggle}
                        onPlaylistMenuPress={onPlaylistMenuPress}
                        isFollowing={followedPlaylists.has(item.playlistId)}
                    />
                ))}
            </ScrollView>
        </View>
    );
});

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
            <ScrollView className="flex-1 pt-6 pl-2">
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
