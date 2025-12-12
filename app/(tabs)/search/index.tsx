import FollowButton from "@/components/artist/FollowButton";
import TrackMenuModal from "@/components/song/TrackMenuModal";
import { usePlayer } from "@/contexts/PlayerContext";
import { searchCategoryPlaylistIds } from "@/data/searchCategoryPlaylistIds";
import { useSearch } from "@/hooks/useSearch";
import { useSearchHistory } from "@/hooks/useSearchHistory";
import { artistService } from "@/services/artist/artist.service";
import { playlistService } from "@/services/playlist/playlist.service";
import { trackService } from "@/services/track/track.service";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Animated,
    Image,
    Keyboard,
    LayoutAnimation,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { UseSearchHistoryReturn } from "@/types/search";

export default function SearchScreen() {
    const router = useRouter();
    const { playTrack, playTrackWithContext } = usePlayer();
    const [query, setQuery] = useState("");
    const [focused, setFocused] = useState(false);
    const [trendingArtists, setTrendingArtists] = useState<any[]>([]);
    const [loadingTrending, setLoadingTrending] = useState(true);
    const [loadingTrackId, setLoadingTrackId] = useState<string | null>(null);
    const [selectedTrack, setSelectedTrack] = useState<any>(null);
    const [showMenu, setShowMenu] = useState(false);
    const [loadingCategory, setLoadingCategory] = useState<string | null>(null);
    const [userPlaylists, setUserPlaylists] = useState<any[]>([]);
    const [spotifyPlaylists, setSpotifyPlaylists] = useState<any[]>([]);
    const [selectedTab, setSelectedTab] = useState<
        "artists" | "tracks" | "playlists"
    >("artists");

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;
    const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const { history, addHistory, removeHistoryItem, clearHistory } =
        useSearchHistory() as UseSearchHistoryReturn;
    const { result, loading, onSearch } = useSearch();

    const navigateToArtist = useCallback(
        (id: string, name: string, img: string) => {
            LayoutAnimation.configureNext(
                LayoutAnimation.Presets.easeInEaseOut,
            );
            router.push({
                pathname: "/(tabs)/search/artist/[name]" as any,
                params: { id, name, img },
            });
        },
        [router],
    );

    useFocusEffect(
        useCallback(() => {
            return () => {
                setQuery("");
                setFocused(false);
            };
        }, []),
    );

    useEffect(() => {
        loadTrendingArtists();
    }, []);

    useEffect(() => {
        if (focused) {
            slideAnim.setValue(50);
            fadeAnim.setValue(0);

            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.spring(slideAnim, {
                    toValue: 0,
                    friction: 8,
                    tension: 40,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.timing(slideAnim, {
                    toValue: 50,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [focused, fadeAnim, slideAnim]);

    const loadTrendingArtists = async () => {
        try {
            setLoadingTrending(true);
            const artists = await artistService.getTopArtists(10);
            setTrendingArtists(artists);
        } catch (error) {
            console.error("Error loading trending artists:", error);
        } finally {
            setLoadingTrending(false);
        }
    };

    useEffect(() => {
        if (query.trim().length === 0) {
            setUserPlaylists([]);
            setSpotifyPlaylists([]);
            return;
        }

        if (debounceTimer.current) clearTimeout(debounceTimer.current);

        debounceTimer.current = setTimeout(async () => {
            onSearch(query);
            // Tìm kiếm playlist của user
            const playlists = await playlistService.searchUserPlaylists(query);
            setUserPlaylists(playlists);
        }, 500);

        return () => {
            if (debounceTimer.current) clearTimeout(debounceTimer.current);
        };
    }, [query, onSearch]);

    useEffect(() => {
        if (result?.playlists?.items) {
            setSpotifyPlaylists(result.playlists.items);
        } else {
            setSpotifyPlaylists([]);
        }
    }, [result]);

    const handlePlayTrack = useCallback(
        async (track: any, isFromHistory = false) => {
            try {
                if (!isFromHistory) {
                    addHistory({
                        name: track.name,
                        image: track.album.images?.[0]?.url,
                        type: "track",
                        id: track.id,
                    });
                }

                setLoadingTrackId(track.id);

                const trackData = await trackService.getTrackById(track.id);

                if (!trackData.preview_url) {
                    Alert.alert(
                        "Không có bản xem trước",
                        `Bài hát "${track.name}" không có sẵn bản xem trước để phát.`,
                    );
                    return;
                }

                const trackToPlay = {
                    id: track.id,
                    name: track.name,
                    artists: track.artists || [{ id: "", name: "" }],
                    album: track.album || {
                        id: "",
                        name: "",
                        images: [],
                    },
                    duration_ms: track.duration_ms || 0,
                    preview_url: trackData.preview_url,
                    uri: track.uri || "",
                    sourceContext: "search" as const,
                };

                await playTrack(trackToPlay);

                setQuery("");
                router.push(`/player/${track.id}`);
            } catch (error: any) {
                if (error?.response?.status === 404) {
                    Alert.alert(
                        "Không có bản xem trước",
                        `Bài hát "${track.name}" không có sẵn bản xem trước để phát.`,
                    );
                } else {
                    playTrack({
                        id: track.id,
                        name: track.name,
                        artists: track.artists || [{ id: "", name: "" }],
                        album: track.album || {
                            id: "",
                            name: "",
                            images: [],
                        },
                        duration_ms: track.duration_ms || 0,
                        preview_url: track.preview_url,
                        uri: track.uri || "",
                        sourceContext: "search" as const,
                    });
                    setQuery("");
                    router.push(`/player/${track.id}`);
                }
            } finally {
                setLoadingTrackId(null);
            }
        },
        [addHistory, playTrack, router],
    );

    const handleHistoryItemPress = useCallback(
        async (item: any) => {
            if (item.type === "artist" && item.id) {
                navigateToArtist(item.id, item.name, item.image || "");
            } else if (item.type === "track" && item.id) {
                const track = {
                    id: item.id,
                    name: item.name,
                    artists: [{ id: "", name: "" }],
                    album: {
                        id: "",
                        name: "",
                        images: item.image ? [{ url: item.image }] : [],
                    },
                    duration_ms: 0,
                    preview_url: null,
                    uri: "",
                };
                await handlePlayTrack(track, true);
            } else if (item.type === "playlist" && item.id) {
                router.push({
                    pathname: "/(tabs)/library/playlist/[id]" as any,
                    params: {
                        id: item.id,
                        playlistId: item.id,
                        albumTitle: item.name,
                        image: item.image || "https://via.placeholder.com/300",
                        type: "backend",
                    },
                });
            } else {
                setQuery(item.name);
            }
        },
        [navigateToArtist, handlePlayTrack, router],
    );

    const handleCategoryPress = useCallback(
        async (cat: any) => {
            try {
                setLoadingCategory(cat.name);

                const playlistIds = searchCategoryPlaylistIds[cat.name] || [];

                if (playlistIds.length === 0) {
                    setLoadingCategory(null);
                    return;
                }

                const playlistsData = await Promise.all(
                    playlistIds.map(async (playlistId, idx) => {
                        const info =
                            await playlistService.getPlaylistInfo(playlistId);
                        return {
                            id: idx + 1,
                            playlistId: playlistId,
                            title: info.name || "Unknown Playlist",
                            imageUrl: info.imageUrl || cat.img,
                        };
                    }),
                );

                setLoadingCategory(null);

                router.push({
                    pathname: `/(tabs)/search/list/playlist-list-view` as any,
                    params: {
                        title: cat.name,
                        playlists: JSON.stringify(playlistsData),
                    },
                });
            } catch (error) {
                console.error("Error loading playlists:", error);
                setLoadingCategory(null);
            }
        },
        [router],
    );

    const clearSearch = useCallback(() => {
        setQuery("");
        Keyboard.dismiss();
    }, []);

    const categories = useMemo(
        () => [
            {
                name: "Chill",
                img: "https://hoanghamobile.com/tin-tuc/wp-content/uploads/2023/07/anh-chill-2-2.jpg",
            },
            {
                name: "Tâm Trạng",
                img: "https://cdn-media.sforum.vn/storage/app/media/thanhhuyen/th%C6%A1%20bu%E1%BB%93n%20ng%E1%BA%AFn%202%20c%C3%A2u/tho-buon-ngan-2-cau-thumb.jpg",
            },
            {
                name: "POP",
                img: "https://cdn2.fptshop.com.vn/unsafe/800x0/nhac_pop_la_gi_1_d4c8bbe2c9.png",
            },
            {
                name: "HIP-HOP",
                img: "https://vanhoaduongpho.com/storage/news/cac-phong-cach-nhac-hip-hop-phan-3_2020.png",
            },
            {
                name: "DANCE",
                img: "https://cdn2.fptshop.com.vn/unsafe/1920x0/filters:format(webp):quality(75)/nhac_dance_42b5e42487.jpg",
            },
            {
                name: "COUNTRY",
                img: "https://media.vneconomy.vn/images/upload/2021/04/21/img20170525174015531.jpg",
            },
            {
                name: "Cổ Điển",
                img: "https://thienvu.com.vn/image/catalog/image2/tin-tuc/nhac-co-dien/nhac-co-dien.jpg",
            },
            {
                name: "JAZZ",
                img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0BvdDDGez-jMBU71Z3UXAxgi2v5IBqpUYzA&s",
            },
            {
                name: "Blues",
                img: "https://cdn2.fptshop.com.vn/unsafe/nhac_blues_6_293cd83ac7.png",
            },
            {
                name: "Ballad",
                img: "https://file.hstatic.net/200000433953/file/nhac_ballad_la_gi_9968e4c40f92449bb35e980e58f06fb6.jpg",
            },
        ],
        [],
    );

    const textHistory = useMemo(
        () => history.filter((item) => item.type === "text"),
        [history],
    );

    const itemHistory = useMemo(
        () => history.filter((item) => item.type !== "text"),
        [history],
    );

    // Xác định nội dung hiển thị
    const showHistory =
        query.trim().length === 0 && focused && history.length > 0;
    const showTrendingArtists = query.trim().length === 0 && focused;
    const showSearchResults = result && query.trim().length > 0;
    const showBrowse = query.trim().length === 0 && !focused;

    return (
        <SafeAreaView className="flex-1 bg-[#080808]">
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View className="flex-1">
                    <ScrollView
                        className="flex-1"
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        {/* HEADER + SEARCH BAR */}
                        <View className="px-6 py-4">
                            <Text className="text-white text-2xl font-bold mb-4">
                                Tìm kiếm
                            </Text>

                            {/* Search Bar */}
                            <View className="flex-row items-center bg-neutral-900 rounded-full px-4 py-3">
                                <Ionicons
                                    name="search"
                                    size={20}
                                    color="#666"
                                />

                                <TextInput
                                    placeholder="Tìm bài hát, nghệ sĩ, album..."
                                    placeholderTextColor="#666"
                                    value={query}
                                    onChangeText={setQuery}
                                    onFocus={() => setFocused(true)}
                                    onBlur={() => {
                                        setTimeout(
                                            () => setFocused(false),
                                            100,
                                        );
                                    }}
                                    style={{
                                        flex: 1,
                                        marginLeft: 12,
                                        marginRight: query.length > 0 ? 8 : 0,
                                        paddingVertical: 6,
                                        paddingRight: 0,
                                        color: "#fff",
                                        fontSize: 16,
                                    }}
                                    returnKeyType="search"
                                    onSubmitEditing={() => {
                                        if (query.trim()) {
                                            addHistory({
                                                name: query,
                                                type: "text",
                                            });
                                        }
                                        Keyboard.dismiss();
                                    }}
                                />

                                {query.length > 0 && (
                                    <TouchableOpacity
                                        onPress={clearSearch}
                                        activeOpacity={0.7}
                                    >
                                        <Ionicons
                                            name="close-circle"
                                            size={20}
                                            color="#666"
                                        />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>

                        {/* LỊCH SỬ TÌM KIẾM */}
                        {showHistory && (
                            <Animated.View
                                className="px-6"
                                style={{
                                    opacity: fadeAnim,
                                    transform: [{ translateY: slideAnim }],
                                }}
                            >
                                <View className="flex-row justify-between mb-4">
                                    <Text className="text-white text-lg font-semibold">
                                        Lịch sử tìm kiếm
                                    </Text>
                                    <TouchableOpacity onPress={clearHistory}>
                                        <Text className="text-red-400 text-sm font-medium">
                                            Xoá hết
                                        </Text>
                                    </TouchableOpacity>
                                </View>

                                {textHistory.map((item, index) => (
                                    <View
                                        key={`text-${index}`}
                                        className="flex-row items-center justify-between mb-3"
                                    >
                                        <TouchableOpacity
                                            className="flex-row items-center flex-1"
                                            onPress={() =>
                                                handleHistoryItemPress(item)
                                            }
                                            activeOpacity={0.7}
                                        >
                                            <Ionicons
                                                name="time"
                                                size={20}
                                                color="#666"
                                                style={{ marginRight: 12 }}
                                            />
                                            <Text className="text-white text-base flex-1">
                                                {item.name}
                                            </Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            onPress={() =>
                                                removeHistoryItem(item.name)
                                            }
                                            activeOpacity={0.7}
                                        >
                                            <Ionicons
                                                name="close"
                                                size={18}
                                                color="#666"
                                            />
                                        </TouchableOpacity>
                                    </View>
                                ))}

                                {itemHistory.map((item, index) => (
                                    <View
                                        key={index}
                                        className="flex-row items-center justify-between mb-3"
                                    >
                                        <TouchableOpacity
                                            className="flex-row items-center flex-1"
                                            onPress={() =>
                                                handleHistoryItemPress(item)
                                            }
                                            activeOpacity={0.7}
                                        >
                                            {item.image ? (
                                                <Image
                                                    source={{ uri: item.image }}
                                                    className={`w-12 h-12 mr-3 ${
                                                        item.type === "artist"
                                                            ? "rounded-full"
                                                            : "rounded-md"
                                                    }`}
                                                />
                                            ) : (
                                                <Ionicons
                                                    name="time"
                                                    size={18}
                                                    color="#666"
                                                    style={{ marginRight: 12 }}
                                                />
                                            )}
                                            <View className="flex-1">
                                                <Text className="text-white text-base">
                                                    {item.name}
                                                </Text>
                                                {item.type !== "text" && (
                                                    <Text className="text-gray-400 text-sm mt-0.5">
                                                        {item.type === "artist"
                                                            ? "Nghệ sĩ"
                                                            : item.type ===
                                                                "playlist"
                                                              ? "Playlist"
                                                              : "Bài hát"}
                                                    </Text>
                                                )}
                                            </View>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            onPress={() =>
                                                removeHistoryItem(item.name)
                                            }
                                            activeOpacity={0.7}
                                        >
                                            <Ionicons
                                                name="close"
                                                size={18}
                                                color="#666"
                                            />
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </Animated.View>
                        )}

                        {/* TRENDING ARTISTS */}
                        {showTrendingArtists && (
                            <Animated.View
                                className="px-6 mt-6"
                                style={{
                                    opacity: fadeAnim,
                                    transform: [{ translateY: slideAnim }],
                                }}
                            >
                                <Text className="text-white text-xl font-bold mb-4">
                                    Nghệ sĩ hàng đầu
                                </Text>

                                {loadingTrending ? (
                                    <ActivityIndicator
                                        color="#1DB954"
                                        size="small"
                                    />
                                ) : (
                                    <>
                                        {trendingArtists
                                            .slice(0, 5)
                                            .map((artist) => (
                                                <TouchableOpacity
                                                    key={artist.id}
                                                    className="flex-row items-center mb-5"
                                                    onPress={() =>
                                                        navigateToArtist(
                                                            artist.id,
                                                            artist.name,
                                                            artist.images?.[0]
                                                                ?.url || "",
                                                        )
                                                    }
                                                    activeOpacity={0.7}
                                                >
                                                    <Image
                                                        source={{
                                                            uri:
                                                                artist
                                                                    .images?.[0]
                                                                    ?.url ||
                                                                "https://via.placeholder.com/100",
                                                        }}
                                                        className="w-14 h-14 rounded-full mr-4"
                                                    />
                                                    <View className="flex-1">
                                                        <Text className="text-white text-base font-medium">
                                                            {artist.name}
                                                        </Text>
                                                        <Text className="text-gray-400 text-sm">
                                                            Nghệ sĩ
                                                        </Text>
                                                    </View>
                                                    <FollowButton
                                                        artistId={artist.id}
                                                        artistName={artist.name}
                                                        artistImage={
                                                            artist.images?.[0]
                                                                ?.url
                                                        }
                                                    />
                                                </TouchableOpacity>
                                            ))}
                                    </>
                                )}
                            </Animated.View>
                        )}

                        {/* LOADING */}
                        {loading && (
                            <View className="px-6 mt-4">
                                <ActivityIndicator
                                    color="#1DB954"
                                    size="large"
                                />
                                <Text className="text-gray-400 text-center mt-3">
                                    Đang tìm kiếm...
                                </Text>
                            </View>
                        )}

                        {/* SEARCH RESULT */}
                        {showSearchResults && (
                            <View className="px-6 mt-4">
                                {/* Tabs */}
                                <ScrollView
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    className="mb-4 -mx-6 px-6"
                                >
                                    <TouchableOpacity
                                        onPress={() =>
                                            setSelectedTab("artists")
                                        }
                                        className={`mr-3 px-7 py-3 rounded-full ${
                                            selectedTab === "artists"
                                                ? "bg-white"
                                                : "bg-neutral-800"
                                        }`}
                                        activeOpacity={0.7}
                                    >
                                        <Text
                                            className={`font-medium ${
                                                selectedTab === "artists"
                                                    ? "text-black"
                                                    : "text-white"
                                            }`}
                                        >
                                            Nghệ sĩ
                                        </Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={() => setSelectedTab("tracks")}
                                        className={`mr-3 px-7 py-3 rounded-full ${
                                            selectedTab === "tracks"
                                                ? "bg-white"
                                                : "bg-neutral-800"
                                        }`}
                                        activeOpacity={0.7}
                                    >
                                        <Text
                                            className={`font-medium ${
                                                selectedTab === "tracks"
                                                    ? "text-black"
                                                    : "text-white"
                                            }`}
                                        >
                                            Bài hát
                                        </Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={() =>
                                            setSelectedTab("playlists")
                                        }
                                        className={`mr-3 px-7 py-3 rounded-full ${
                                            selectedTab === "playlists"
                                                ? "bg-white"
                                                : "bg-neutral-800"
                                        }`}
                                        activeOpacity={0.7}
                                    >
                                        <Text
                                            className={`font-medium ${
                                                selectedTab === "playlists"
                                                    ? "text-black"
                                                    : "text-white"
                                            }`}
                                        >
                                            Playlist
                                        </Text>
                                    </TouchableOpacity>
                                </ScrollView>

                                {/* My Playlists */}
                                {selectedTab === "playlists" &&
                                    userPlaylists.length > 0 && (
                                        <>
                                            <Text className="text-white text-lg font-semibold mb-3">
                                                Playlist công khai
                                            </Text>

                                            {userPlaylists.map(
                                                (playlist: any) => {
                                                    const ownerName =
                                                        typeof playlist.owner ===
                                                        "object"
                                                            ? playlist.owner
                                                                  ?.displayName
                                                            : "Unknown";

                                                    // Fallback: dùng ảnh bài đầu tiên hoặc placeholder
                                                    const playlistImage =
                                                        playlist.coverImage ||
                                                        playlist.songs?.[0]
                                                            ?.coverImage ||
                                                        "https://via.placeholder.com/300";

                                                    return (
                                                        <TouchableOpacity
                                                            key={playlist._id}
                                                            className="flex-row items-center mb-4"
                                                            onPress={() => {
                                                                addHistory({
                                                                    name: playlist.name,
                                                                    image: playlistImage,
                                                                    type: "playlist",
                                                                    id: playlist._id,
                                                                });
                                                                router.push({
                                                                    pathname:
                                                                        "/(tabs)/library/playlist/[id]" as any,
                                                                    params: {
                                                                        id: playlist._id,
                                                                        playlistId:
                                                                            playlist._id,
                                                                        albumTitle:
                                                                            playlist.name,
                                                                        subtitle:
                                                                            ownerName,
                                                                        image: playlistImage,
                                                                        type: "backend",
                                                                    },
                                                                });
                                                            }}
                                                            activeOpacity={0.7}
                                                        >
                                                            <Image
                                                                source={{
                                                                    uri: playlistImage,
                                                                }}
                                                                className="w-14 h-14 rounded-lg mr-4"
                                                            />
                                                            <View className="flex-1">
                                                                <Text className="text-white text-base font-medium">
                                                                    {
                                                                        playlist.name
                                                                    }
                                                                </Text>
                                                                <Text className="text-gray-400 text-sm">
                                                                    {ownerName}{" "}
                                                                    •{" "}
                                                                    {playlist
                                                                        .songs
                                                                        ?.length ||
                                                                        0}{" "}
                                                                    bài
                                                                </Text>
                                                            </View>
                                                            <Ionicons
                                                                name="chevron-forward"
                                                                size={20}
                                                                color="#666"
                                                            />
                                                        </TouchableOpacity>
                                                    );
                                                },
                                            )}
                                        </>
                                    )}

                                {/* Spotify Playlists */}
                                {selectedTab === "playlists" &&
                                    spotifyPlaylists.length > 0 && (
                                        <>
                                            <Text className="text-white text-lg font-semibold mb-3 mt-4">
                                                Playlist từ Spotify
                                            </Text>

                                            {spotifyPlaylists.map(
                                                (playlist: any) => {
                                                    if (!playlist) return null;

                                                    const playlistImage =
                                                        playlist.images &&
                                                        playlist.images.length >
                                                            0
                                                            ? playlist.images[0]
                                                                  ?.url
                                                            : "https://via.placeholder.com/300";

                                                    const ownerName =
                                                        playlist.owner
                                                            ?.display_name ||
                                                        "Spotify";
                                                    const trackCount =
                                                        playlist.tracks
                                                            ?.total || 0;

                                                    return (
                                                        <TouchableOpacity
                                                            key={playlist.id}
                                                            className="flex-row items-center mb-4"
                                                            onPress={() => {
                                                                addHistory({
                                                                    name:
                                                                        playlist.name ||
                                                                        "Unknown Playlist",
                                                                    image: playlistImage,
                                                                    type: "playlist",
                                                                    id: playlist.id,
                                                                });
                                                                router.push({
                                                                    pathname:
                                                                        "/(tabs)/library/playlist/[id]" as any,
                                                                    params: {
                                                                        id: playlist.id,
                                                                        playlistId:
                                                                            playlist.id,
                                                                        albumTitle:
                                                                            playlist.name ||
                                                                            "Unknown Playlist",
                                                                        subtitle:
                                                                            ownerName,
                                                                        image: playlistImage,
                                                                        type: "spotify",
                                                                    },
                                                                });
                                                            }}
                                                            activeOpacity={0.7}
                                                        >
                                                            <Image
                                                                source={{
                                                                    uri: playlistImage,
                                                                }}
                                                                className="w-14 h-14 rounded-lg mr-4"
                                                            />
                                                            <View className="flex-1">
                                                                <Text className="text-white text-base font-medium">
                                                                    {playlist.name ||
                                                                        "Unknown Playlist"}
                                                                </Text>
                                                                <Text className="text-gray-400 text-sm">
                                                                    {ownerName}{" "}
                                                                    •{" "}
                                                                    {trackCount}{" "}
                                                                    bài
                                                                </Text>
                                                            </View>
                                                            <Ionicons
                                                                name="chevron-forward"
                                                                size={20}
                                                                color="#666"
                                                            />
                                                        </TouchableOpacity>
                                                    );
                                                },
                                            )}
                                        </>
                                    )}

                                {/* Artists */}
                                {selectedTab === "artists" &&
                                    result.artists?.items?.length > 0 && (
                                        <>
                                            <Text className="text-white text-lg font-semibold mb-3"></Text>

                                            {result.artists.items.map(
                                                (artist: any) => (
                                                    <TouchableOpacity
                                                        key={artist.id}
                                                        className="flex-row items-center mb-5"
                                                        onPress={() => {
                                                            addHistory({
                                                                name: artist.name,
                                                                image: artist
                                                                    .images?.[0]
                                                                    ?.url,
                                                                type: "artist",
                                                                id: artist.id,
                                                            });
                                                            navigateToArtist(
                                                                artist.id,
                                                                artist.name,
                                                                artist
                                                                    .images?.[0]
                                                                    ?.url || "",
                                                            );
                                                        }}
                                                        activeOpacity={0.7}
                                                    >
                                                        <Image
                                                            source={{
                                                                uri:
                                                                    artist
                                                                        .images?.[0]
                                                                        ?.url ||
                                                                    "https://via.placeholder.com/100",
                                                            }}
                                                            className="w-14 h-14 rounded-full mr-4"
                                                        />
                                                        <View className="flex-1">
                                                            <Text className="text-white text-base font-medium">
                                                                {artist.name}
                                                            </Text>
                                                            <Text className="text-gray-400 text-sm">
                                                                Nghệ sĩ
                                                            </Text>
                                                        </View>
                                                        <FollowButton
                                                            artistId={artist.id}
                                                            artistName={
                                                                artist.name
                                                            }
                                                            artistImage={
                                                                artist
                                                                    .images?.[0]
                                                                    ?.url
                                                            }
                                                        />
                                                    </TouchableOpacity>
                                                ),
                                            )}
                                        </>
                                    )}

                                {/* Tracks */}
                                {selectedTab === "tracks" &&
                                    result.tracks?.items?.length > 0 && (
                                        <>
                                            <Text className="text-white text-lg font-semibold mb-3"></Text>

                                            {result.tracks.items.map(
                                                (track: any) => (
                                                    <View
                                                        key={track.id}
                                                        className="flex-row items-center mb-4"
                                                    >
                                                        <TouchableOpacity
                                                            className="flex-row items-center flex-1"
                                                            disabled={
                                                                loadingTrackId ===
                                                                track.id
                                                            }
                                                            onPress={() =>
                                                                handlePlayTrack(
                                                                    track,
                                                                )
                                                            }
                                                            activeOpacity={0.7}
                                                        >
                                                            <Image
                                                                source={{
                                                                    uri: track
                                                                        .album
                                                                        .images?.[0]
                                                                        ?.url,
                                                                }}
                                                                className="w-14 h-14 rounded-lg mr-4"
                                                            />
                                                            <View className="flex-1">
                                                                <Text className="text-white text-base">
                                                                    {track.name}
                                                                </Text>
                                                                <Text className="text-gray-400 text-sm">
                                                                    {
                                                                        track
                                                                            .artists[0]
                                                                            .name
                                                                    }
                                                                </Text>
                                                            </View>

                                                            {loadingTrackId ===
                                                                track.id && (
                                                                <ActivityIndicator
                                                                    size="small"
                                                                    color="#1DB954"
                                                                    style={{
                                                                        marginRight: 8,
                                                                    }}
                                                                />
                                                            )}
                                                        </TouchableOpacity>

                                                        <TouchableOpacity
                                                            onPress={() => {
                                                                setSelectedTrack(
                                                                    track,
                                                                );
                                                                setShowMenu(
                                                                    true,
                                                                );
                                                            }}
                                                            className="p-2"
                                                            activeOpacity={0.7}
                                                        >
                                                            <Ionicons
                                                                name="ellipsis-vertical"
                                                                size={20}
                                                                color="#666"
                                                            />
                                                        </TouchableOpacity>
                                                    </View>
                                                ),
                                            )}
                                        </>
                                    )}
                            </View>
                        )}

                        {/* TRENDING */}
                        {showBrowse && (
                            <View className="px-6 mt-5">
                                <Text className="text-white text-lg font-semibold mb-4">
                                    🔥 Đề xuất
                                </Text>

                                {loadingTrending ? (
                                    <ActivityIndicator
                                        color="#1DB954"
                                        size="small"
                                    />
                                ) : (
                                    <ScrollView
                                        horizontal
                                        showsHorizontalScrollIndicator={false}
                                        className="-mx-6 px-6"
                                    >
                                        {trendingArtists.map((artist) => (
                                            <TouchableOpacity
                                                key={artist.id}
                                                className="items-center mr-7"
                                                onPress={() =>
                                                    navigateToArtist(
                                                        artist.id,
                                                        artist.name,
                                                        artist.images?.[0]
                                                            ?.url || "",
                                                    )
                                                }
                                                activeOpacity={0.7}
                                            >
                                                <Image
                                                    source={{
                                                        uri:
                                                            artist.images?.[0]
                                                                ?.url ||
                                                            "https://via.placeholder.com/100",
                                                    }}
                                                    className="w-20 h-20 rounded-full"
                                                />
                                                <Text
                                                    className="text-white text-xs mt-2 text-center w-20"
                                                    numberOfLines={2}
                                                >
                                                    {artist.name}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                )}
                            </View>
                        )}

                        {/* BROWSE */}
                        {showBrowse && (
                            <View className="px-6 mt-6 mb-10">
                                <Text className="text-white text-lg font-semibold mb-4">
                                    Danh mục
                                </Text>

                                <View className="flex-row flex-wrap justify-between">
                                    {categories.map((cat, index) => (
                                        <TouchableOpacity
                                            key={index}
                                            className="w-[48%] h-28 mb-4 rounded-xl overflow-hidden"
                                            disabled={
                                                loadingCategory === cat.name
                                            }
                                            onPress={() =>
                                                handleCategoryPress(cat)
                                            }
                                            activeOpacity={0.8}
                                        >
                                            <Image
                                                source={{ uri: cat.img }}
                                                className="w-full h-full absolute opacity-80"
                                            />
                                            <View className="absolute inset-0 bg-black/30" />

                                            {loadingCategory === cat.name ? (
                                                <View className="absolute inset-0 bg-black/50 justify-center items-center">
                                                    <ActivityIndicator
                                                        color="white"
                                                        size="small"
                                                    />
                                                </View>
                                            ) : null}

                                            <Text className="text-white text-lg font-bold absolute bottom-2 left-2">
                                                {cat.name}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        )}

                        <View className="h-24" />
                    </ScrollView>
                </View>
            </TouchableWithoutFeedback>

            <TrackMenuModal
                visible={showMenu}
                track={selectedTrack}
                onClose={() => setShowMenu(false)}
                onSuccess={() => setQuery("")}
            />
        </SafeAreaView>
    );
}
