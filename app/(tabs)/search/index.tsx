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
import { useCallback, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Animated,
    Easing,
    Image,
    LayoutAnimation,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SearchScreen() {
    const router = useRouter();
    const { playTrack } = usePlayer();
    const [query, setQuery] = useState("");
    const [focused, setFocused] = useState(false);
    const [trendingArtists, setTrendingArtists] = useState<any[]>([]);
    const [loadingTrending, setLoadingTrending] = useState(true);
    const [loadingTrackId, setLoadingTrackId] = useState<string | null>(null);
    const [selectedTrack, setSelectedTrack] = useState<any>(null);
    const [showMenu, setShowMenu] = useState(false);
    const [loadingCategory, setLoadingCategory] = useState<string | null>(null);

    // Animation values
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;

    const { history, addHistory, removeHistoryItem, clearHistory } =
        useSearchHistory();
    const { result, loading, onSearch } = useSearch();

    // Helper function để navigate với animation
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

    // Reset trang tìm kiếm khi chuyển tab
    useFocusEffect(
        useCallback(() => {
            // Reset khi vào trang
            return () => {
                // Cleanup khi rời trang
                setQuery("");
                setFocused(false);
            };
        }, []),
    );

    // Load trending artists khi component mount
    useEffect(() => {
        loadTrendingArtists();
    }, []);

    useEffect(() => {
        if (focused) {
            // Reset về vị trí ban đầu trước khi animate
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

    // SEARCH REALTIME – LƯU LỊCH SỬ CHỈ KHI CÓ TEXT
    useEffect(() => {
        if (query.trim().length === 0) return;

        const timeout = setTimeout(() => {
            onSearch(query);
        }, 300);

        return () => clearTimeout(timeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [query]);

    const categories = [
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
    ];

    return (
        <SafeAreaView className="flex-1 bg-[#080808]">
            <ScrollView
                className="flex-1 px-4"
                keyboardShouldPersistTaps="handled"
            >
                {/* SEARCH BAR */}
                <View className="flex-row items-center bg-neutral-900 rounded-full px-4 py-2 mt-6">
                    <Ionicons name="search" size={28} color="gray" />

                    <TextInput
                        placeholder="Search songs, artist, album or playlist..."
                        placeholderTextColor="gray"
                        value={query}
                        onChangeText={setQuery}
                        onFocus={() => setFocused(true)}
                        onBlur={() => setFocused(false)}
                        className="ml-2 flex-1 text-white"
                        returnKeyType="search"
                        onSubmitEditing={() => addHistory(query)}
                    />

                    {query.length > 0 && (
                        <TouchableOpacity onPress={() => setQuery("")}>
                            <Ionicons
                                name="close-circle"
                                size={20}
                                color="gray"
                            />
                        </TouchableOpacity>
                    )}
                </View>

                {/* LỊCH SỬ TÌM KIẾM */}
                {query.trim().length === 0 && focused && history.length > 0 && (
                    <Animated.View
                        className="mt-6"
                        style={{
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                        }}
                    >
                        <View className="flex-row justify-between mb-3">
                            <Text className="text-white text-lg font-semibold">
                                Lịch sử tìm kiếm
                            </Text>

                            <TouchableOpacity onPress={clearHistory}>
                                <Text className="text-red-400 text-sm">
                                    Xoá hết
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Text search ở trên */}
                        {history
                            .filter((item) => item.type === "text")
                            .map((item, index) => (
                                <View
                                    key={`text-${index}`}
                                    className="flex-row items-center justify-between mb-3"
                                >
                                    <TouchableOpacity
                                        className="flex-row items-center flex-1"
                                        onPress={() => {
                                            setQuery(item.name);
                                            onSearch(item.name);
                                        }}
                                    >
                                        <Ionicons
                                            name="time"
                                            size={20}
                                            color="gray"
                                            style={{ marginRight: 12 }}
                                        />
                                        <View className="flex-1">
                                            <Text className="text-white text-base">
                                                {item.name}
                                            </Text>
                                        </View>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={() =>
                                            removeHistoryItem(item.name)
                                        }
                                    >
                                        <Ionicons
                                            name="close"
                                            size={18}
                                            color="gray"
                                        />
                                    </TouchableOpacity>
                                </View>
                            ))}

                        {/* Artist và Track ở dưới */}
                        {history
                            .filter((item) => item.type !== "text")
                            .map((item, index) => (
                                <View
                                    key={index}
                                    className="flex-row items-center justify-between mb-3"
                                >
                                    <TouchableOpacity
                                        className="flex-row items-center flex-1"
                                        onPress={async () => {
                                            if (
                                                item.type === "artist" &&
                                                item.id
                                            ) {
                                                // Vào trang artist
                                                navigateToArtist(
                                                    item.id,
                                                    item.name,
                                                    item.image || "",
                                                );
                                            } else if (
                                                item.type === "track" &&
                                                item.id
                                            ) {
                                                try {
                                                    const trackData =
                                                        await trackService.getTrackById(
                                                            item.id,
                                                        );

                                                    // Kiểm tra xem track có preview_url không
                                                    if (
                                                        !trackData.preview_url
                                                    ) {
                                                        Alert.alert(
                                                            "Không có bản xem trước",
                                                            `Bài hát "${item.name}" không có sẵn bản xem trước để phát.`,
                                                        );
                                                        return;
                                                    }

                                                    playTrack({
                                                        id: item.id,
                                                        name: item.name,
                                                        artists: [
                                                            {
                                                                id: "",
                                                                name: "",
                                                            },
                                                        ],
                                                        album: {
                                                            id: "",
                                                            name: "",
                                                            images: item.image
                                                                ? [
                                                                      {
                                                                          url: item.image,
                                                                          height: 0,
                                                                          width: 0,
                                                                      },
                                                                  ]
                                                                : [],
                                                        },
                                                        duration_ms: 0,
                                                        preview_url:
                                                            trackData.preview_url,
                                                        uri: "",
                                                    });
                                                    router.push(
                                                        `/player/${item.id}`,
                                                    );
                                                } catch (error: any) {
                                                    // Xử lý lỗi 404 hoặc lỗi không có preview
                                                    if (
                                                        error?.response
                                                            ?.status === 404
                                                    ) {
                                                        Alert.alert(
                                                            "Không có bản xem trước",
                                                            `Bài hát "${item.name}" không có sẵn bản xem trước để phát.`,
                                                        );
                                                    } else {
                                                        Alert.alert(
                                                            "Lỗi",
                                                            "Không thể phát bài hát này. Vui lòng thử lại sau.",
                                                        );
                                                    }
                                                }
                                            } else {
                                                // Text search - tìm kiếm như cũ
                                                setQuery(item.name);
                                                onSearch(item.name);
                                            }
                                        }}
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
                                                color="gray"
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
                                                        : "Bài hát"}
                                                </Text>
                                            )}
                                        </View>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={() =>
                                            removeHistoryItem(item.name)
                                        }
                                    >
                                        <Ionicons
                                            name="close"
                                            size={18}
                                            color="gray"
                                        />
                                    </TouchableOpacity>
                                </View>
                            ))}
                    </Animated.View>
                )}

                {/* TRENDING ARTISTS KHI FOCUS VÀO Ô TÌM KIẾM */}
                {query.trim().length === 0 && focused && (
                    <Animated.View
                        className="mt-6"
                        style={{
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                        }}
                    >
                        <Text className="text-white text-xl font-bold mb-4">
                            Nghệ sĩ hàng đầu
                        </Text>

                        {loadingTrending ? (
                            <ActivityIndicator color="#1DB954" size="small" />
                        ) : (
                            <>
                                {trendingArtists
                                    .slice(0, 5)
                                    .map((artist, index) => (
                                        <TouchableOpacity
                                            key={artist.id || index}
                                            className="flex-row items-center mb-5"
                                            onPress={() =>
                                                navigateToArtist(
                                                    artist.id,
                                                    artist.name,
                                                    artist.images?.[0]?.url ||
                                                        "",
                                                )
                                            }
                                        >
                                            <Image
                                                source={{
                                                    uri:
                                                        artist.images?.[0]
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
                                                    artist.images?.[0]?.url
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
                    <View className="mt-4">
                        <ActivityIndicator color="white" />
                    </View>
                )}

                {/* SEARCH RESULT */}
                {result && query.trim().length > 0 && (
                    <View className="mt-6">
                        {/* Artists - ĐƯA LÊN TRƯỚC VÀ CUỘN NGANG */}
                        {result.artists?.items?.length > 0 && (
                            <>
                                <Text className="text-white text-lg font-semibold mb-3">
                                    Nghệ sĩ
                                </Text>

                                <ScrollView
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    className="mb-6"
                                >
                                    {result.artists.items.map((artist: any) => (
                                        <TouchableOpacity
                                            key={artist.id}
                                            className="bg-neutral-900 rounded-lg p-4 mr-3 w-52"
                                            onPress={() => {
                                                addHistory({
                                                    name: artist.name,
                                                    image: artist.images?.[0]
                                                        ?.url,
                                                    type: "artist",
                                                    id: artist.id,
                                                });
                                                navigateToArtist(
                                                    artist.id,
                                                    artist.name,
                                                    artist.images?.[0]?.url ||
                                                        "",
                                                );
                                            }}
                                        >
                                            <Image
                                                source={{
                                                    uri:
                                                        artist.images?.[0]
                                                            ?.url ||
                                                        "https://via.placeholder.com/100",
                                                }}
                                                className="w-20 h-20 rounded-full mb-3"
                                            />
                                            <Text
                                                className="text-white text-base font-semibold mb-1"
                                                numberOfLines={1}
                                            >
                                                {artist.name}
                                            </Text>
                                            <Text className="text-gray-400 text-xs mb-3">
                                                Nghệ sĩ
                                            </Text>
                                            <FollowButton
                                                artistId={artist.id}
                                                artistName={artist.name}
                                                artistImage={
                                                    artist.images?.[0]?.url
                                                }
                                            />
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </>
                        )}

                        {/* Tracks - ĐƯA XUỐNG SAU */}
                        {result.tracks?.items?.length > 0 && (
                            <>
                                <Text className="text-white text-lg font-semibold mb-3">
                                    Bài hát
                                </Text>

                                {result.tracks.items.map((track: any) => (
                                    <View
                                        key={track.id}
                                        className="flex-row items-center mb-4"
                                    >
                                        <TouchableOpacity
                                            className="flex-row items-center flex-1"
                                            disabled={
                                                loadingTrackId === track.id
                                            }
                                            onPress={async () => {
                                                try {
                                                    addHistory({
                                                        name: track.name,
                                                        image: track.album
                                                            .images?.[0]?.url,
                                                        type: "track",
                                                        id: track.id,
                                                    });
                                                    setLoadingTrackId(track.id);
                                                    console.log(
                                                        "🎵 Fetching preview_url from backend:",
                                                        "🎵 === TRACK CLICKED ===",
                                                    );
                                                    console.log(
                                                        "📝 Track Name:",
                                                        track.name,
                                                    );
                                                    console.log(
                                                        "🆔 Spotify Track ID:",
                                                        track.id,
                                                    );
                                                    console.log(
                                                        "🎤 Artists:",
                                                        track.artists
                                                            .map(
                                                                (a: any) =>
                                                                    a.name,
                                                            )
                                                            .join(", "),
                                                    );
                                                    console.log(
                                                        "💿 Album:",
                                                        track.album.name,
                                                    );
                                                    console.log(
                                                        "🖼️ Album Image:",
                                                        track.album.images?.[0]
                                                            ?.url,
                                                    );
                                                    console.log(
                                                        "📻 Spotify Preview URL:",
                                                        track.preview_url ||
                                                            "null",
                                                    );
                                                    console.log("---");
                                                    console.log(
                                                        "🔍 Fetching from backend with ID:",
                                                        track.id,
                                                    );

                                                    // Chỉ lấy preview_url từ backend
                                                    const trackData =
                                                        await trackService.getTrackById(
                                                            track.id,
                                                        );

                                                    console.log(
                                                        "✅ Preview URL from backend:",
                                                        "✅ Backend Response:",
                                                    );
                                                    console.log(
                                                        "   - Backend Track ID:",
                                                        trackData.id,
                                                    );
                                                    console.log(
                                                        "   - Backend Track Name:",
                                                        trackData.name,
                                                    );
                                                    console.log(
                                                        "   - Backend Preview URL:",
                                                        trackData.preview_url,
                                                    );
                                                    console.log(
                                                        "   - ID Match:",
                                                        trackData.id ===
                                                            track.id
                                                            ? "✅ YES"
                                                            : "❌ NO",
                                                    );
                                                    console.log(
                                                        "======================",
                                                    );

                                                    // Dùng data từ Spotify API, chỉ thay preview_url từ backend
                                                    playTrack({
                                                        id: track.id,
                                                        name: track.name,
                                                        artists: track.artists,
                                                        album: track.album,
                                                        duration_ms:
                                                            track.duration_ms,
                                                        preview_url:
                                                            trackData.preview_url,
                                                        uri: track.uri,
                                                    });

                                                    setQuery("");
                                                    router.push(
                                                        `/player/${track.id}`,
                                                    );
                                                } catch (error) {
                                                    console.error(
                                                        "❌ Error loading track:",
                                                        error,
                                                    );

                                                    // Fallback: dùng data từ Spotify API nếu backend fail
                                                    playTrack({
                                                        id: track.id,
                                                        name: track.name,
                                                        artists: track.artists,
                                                        album: track.album,
                                                        duration_ms:
                                                            track.duration_ms,
                                                        preview_url:
                                                            track.preview_url,
                                                        uri: track.uri,
                                                    });
                                                    setQuery("");
                                                    router.push(
                                                        `/player/${track.id}`,
                                                    );
                                                } finally {
                                                    setLoadingTrackId(null);
                                                }
                                            }}
                                        >
                                            <Image
                                                source={{
                                                    uri: track.album.images?.[0]
                                                        ?.url,
                                                }}
                                                className="w-14 h-14 rounded-lg mr-4"
                                            />
                                            <View className="flex-1">
                                                <Text className="text-white text-base">
                                                    {track.name}
                                                </Text>
                                                <Text className="text-gray-400 text-sm">
                                                    {track.artists[0].name}
                                                </Text>
                                            </View>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            onPress={() => {
                                                setSelectedTrack(track);
                                                setShowMenu(true);
                                            }}
                                            className="p-2"
                                        >
                                            <Ionicons
                                                name="ellipsis-vertical"
                                                size={20}
                                                color="gray"
                                            />
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </>
                        )}
                    </View>
                )}

                {/* TRENDING */}
                {query.trim().length === 0 && !focused && (
                    <View className="mt-5">
                        <Text className="text-white text-lg font-semibold mb-3">
                            🔥 Đề xuất
                        </Text>

                        {loadingTrending ? (
                            <ActivityIndicator color="#1DB954" size="small" />
                        ) : (
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                            >
                                {trendingArtists.map((artist, index) => (
                                    <TouchableOpacity
                                        key={artist.id || index}
                                        className="items-center mr-7"
                                        onPress={() =>
                                            navigateToArtist(
                                                artist.id,
                                                artist.name,
                                                artist.images?.[0]?.url || "",
                                            )
                                        }
                                    >
                                        <Image
                                            source={{
                                                uri:
                                                    artist.images?.[0]?.url ||
                                                    "https://via.placeholder.com/100",
                                            }}
                                            className="w-20 h-20 rounded-full"
                                        />
                                        <Text
                                            className="text-white text-xs mt-1 text-center w-20"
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
                {query.trim().length === 0 && !focused && (
                    <View className="mt-5 mb-10">
                        <Text className="text-white text-lg font-semibold mb-3">
                            Browse
                        </Text>

                        <View className="flex-row flex-wrap justify-between">
                            {categories.map((cat, index) => (
                                <TouchableOpacity
                                    key={index}
                                    className="w-[48%] h-28 mb-6 rounded-xl overflow-hidden"
                                    disabled={loadingCategory === cat.name}
                                    onPress={async () => {
                                        try {
                                            setLoadingCategory(cat.name);

                                            const playlistIds =
                                                searchCategoryPlaylistIds[
                                                    cat.name
                                                ] || [];

                                            if (playlistIds.length === 0) {
                                                setLoadingCategory(null);
                                                return;
                                            }

                                            const playlistsData =
                                                await Promise.all(
                                                    playlistIds.map(
                                                        async (
                                                            playlistId,
                                                            idx,
                                                        ) => {
                                                            const info =
                                                                await playlistService.getPlaylistInfo(
                                                                    playlistId,
                                                                );
                                                            return {
                                                                id: idx + 1,
                                                                playlistId:
                                                                    playlistId,
                                                                title:
                                                                    info.name ||
                                                                    "Unknown Playlist",
                                                                imageUrl:
                                                                    info.imageUrl ||
                                                                    cat.img,
                                                            };
                                                        },
                                                    ),
                                                );

                                            setLoadingCategory(null);

                                            router.push({
                                                pathname:
                                                    `/(tabs)/search/list/playlist-list-view` as any,
                                                params: {
                                                    title: cat.name,
                                                    playlists:
                                                        JSON.stringify(
                                                            playlistsData,
                                                        ),
                                                },
                                            });
                                        } catch (error) {
                                            console.error(
                                                "Error loading playlists:",
                                                error,
                                            );
                                            setLoadingCategory(null);
                                        }
                                    }}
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
            </ScrollView>

            {/* Track Menu Modal */}
            <TrackMenuModal
                visible={showMenu}
                track={selectedTrack}
                onClose={() => setShowMenu(false)}
                onSuccess={() => setQuery("")}
            />
            <View style={{ height: 20 }} />
        </SafeAreaView>
    );
}
