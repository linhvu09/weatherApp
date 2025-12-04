import FollowButton from "@/components/artist/FollowButton";
import TrackMenuModal from "@/components/ui/TrackMenuModal";
import { usePlayer } from "@/contexts/PlayerContext";
import { searchCategoryPlaylistIds } from "@/data/searchCategoryPlaylistIds";
import { useSearch } from "@/hooks/useSearch";
import { useSearchHistory } from "@/hooks/useSearchHistory";
import { artistService } from "@/services/artist/artist.service";
import { playlistService } from "@/services/playlist/playlist.service";
import { trackService } from "@/services/track/track.service";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Image,
    PanResponder,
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
    const [activeFilter, setActiveFilter] = useState<string>("all");

    const { history, addHistory, removeHistoryItem, clearHistory } =
        useSearchHistory();
    const { result, loading, onSearch } = useSearch();

    const filters = ["Bài hát", "Danh sách phát", "Nghệ sĩ", "Podcast"];

    // Load trending artists khi component mount
    useEffect(() => {
        loadTrendingArtists();
    }, []);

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
    }, [query]);

    // SWIPE BACK – CHỈ NHẬN VUỐT NGANG, HẠN CHẾ VUỐT CHÉO
    const panResponder = PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => {
            return Math.abs(g.dx) > 20 && Math.abs(g.dx) > Math.abs(g.dy);
        },
        onPanResponderRelease: (_, g) => {
            if (g.dx > 80 && Math.abs(g.dy) < 30) {
                router.back();
            }
        },
    });

    const categories = Object.keys(searchCategoryPlaylistIds).map((name) => {
        const playlistIds = searchCategoryPlaylistIds[name];

        // Map category names to images
        const categoryImages: Record<string, string> = {
            Chill: "https://hoanghamobile.com/tin-tuc/wp-content/uploads/2023/07/anh-chill-2-2.jpg",
            "Tâm Trạng":
                "https://cdn-media.sforum.vn/storage/app/media/thanhhuyen/th%C6%A1%20bu%E1%BB%93n%20ng%E1%BA%AFn%202%20c%C3%A2u/tho-buon-ngan-2-cau-thumb.jpg",
            POP: "https://cdn2.fptshop.com.vn/unsafe/800x0/nhac_pop_la_gi_1_d4c8bbe2c9.png",
            "HIP-HOP":
                "https://vanhoaduongpho.com/storage/news/cac-phong-cach-nhac-hip-hop-phan-3_2020.png",
            DANCE: "https://cdn2.fptshop.com.vn/unsafe/1920x0/filters:format(webp):quality(75)/nhac_dance_42b5e42487.jpg",
            COUNTRY:
                "https://media.vneconomy.vn/images/upload/2021/04/21/img20170525174015531.jpg",
            "Cổ Điển":
                "https://thienvu.com.vn/image/catalog/image2/tin-tuc/nhac-co-dien/nhac-co-dien.jpg",
            JAZZ: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0BvdDDGez-jMBU71Z3UXAxgi2v5IBqpUYzA&s",
            Blues: "https://cdn2.fptshop.com.vn/unsafe/nhac_blues_6_293cd83ac7.png",
            Ballad: "https://file.hstatic.net/200000433953/file/nhac_ballad_la_gi_9968e4c40f92449bb35e980e58f06fb6.jpg",
        };

        return {
            name,
            playlistIds,
            img: categoryImages[name] || "https://via.placeholder.com/200",
        };
    });

    return (
        <SafeAreaView
            className="flex-1 bg-[#080808]"
            {...panResponder.panHandlers}
        >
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

                {/* FILTERS - Hiển thị khi có focus vào ô tìm kiếm */}
                {focused && (
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        className="mt-4"
                    >
                        {filters.map((filter, index) => (
                            <TouchableOpacity
                                key={index}
                                onPress={() => setActiveFilter(filter)}
                                className={`px-4 py-2 rounded-full mr-2 ${
                                    activeFilter === filter
                                        ? "bg-white"
                                        : "bg-neutral-800"
                                }`}
                            >
                                <Text
                                    className={`${
                                        activeFilter === filter
                                            ? "text-black font-semibold"
                                            : "text-white"
                                    }`}
                                >
                                    {filter}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                )}

                {/* LỊCH SỬ TÌM KIẾM */}
                {query.trim().length === 0 && focused && history.length > 0 && (
                    <View className="mt-6">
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

                        {history.map((item, index) => (
                            <View
                                key={index}
                                className="flex-row items-center justify-between mb-3"
                            >
                                <TouchableOpacity
                                    className="flex-row items-center flex-1"
                                    onPress={() => {
                                        setQuery(item);
                                        onSearch(item);
                                    }}
                                >
                                    <Ionicons
                                        name="time"
                                        size={18}
                                        color="gray"
                                    />
                                    <Text className="text-white ml-2">
                                        {item}
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={() => removeHistoryItem(item)}
                                >
                                    <Ionicons
                                        name="close"
                                        size={18}
                                        color="gray"
                                    />
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                )}

                {/* TRENDING ARTISTS KHI FOCUS VÀO Ô TÌM KIẾM */}
                {query.trim().length === 0 && focused && (
                    <View className="mt-6">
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
                                                router.push({
                                                    pathname:
                                                        "/(tabs)/search/artist/[name]" as any,
                                                    params: {
                                                        id: artist.id,
                                                        name: artist.name,
                                                        img:
                                                            artist.images?.[0]
                                                                ?.url || "",
                                                    },
                                                })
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
                    </View>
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
                                            onPress={() =>
                                                router.push({
                                                    pathname:
                                                        "/(tabs)/search/artist/[name]" as any,
                                                    params: {
                                                        id: artist.id,
                                                        name: artist.name,
                                                        img: artist.images?.[0]
                                                            ?.url,
                                                    },
                                                })
                                            }
                                        >
                                            <Image
                                                source={{
                                                    uri:
                                                        artist.images?.[0]
                                                            ?.url ||
                                                        "https://via.placeholder.com/100",
                                                }}
                                                className="w-16 h-16 rounded-full mb-3"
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
                    <View className="mt-10">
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
                                            router.push({
                                                pathname:
                                                    "/(tabs)/search/artist/[name]" as any,
                                                params: {
                                                    id: artist.id,
                                                    name: artist.name,
                                                    img:
                                                        artist.images?.[0]
                                                            ?.url || "",
                                                },
                                            })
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
                    <View className="mt-8 mb-10">
                        <Text className="text-white text-lg font-semibold mb-3">
                            Browse
                        </Text>

                        <View className="flex-row flex-wrap justify-between">
                            {categories.map((cat, index) => (
                                <TouchableOpacity
                                    key={index}
                                    className="w-[48%] h-28 mb-6 rounded-xl overflow-hidden"
                                    onPress={async () => {
                                        try {
                                            // Load playlist info
                                            const playlists = await Promise.all(
                                                cat.playlistIds.map(
                                                    async (
                                                        id: string,
                                                        idx: number,
                                                    ) => {
                                                        const info =
                                                            await playlistService.getPlaylistInfo(
                                                                id,
                                                            );
                                                        return {
                                                            id: idx + 1,
                                                            playlistId: id,
                                                            title:
                                                                info.name ||
                                                                `${cat.name} Playlist ${idx + 1}`,
                                                            imageUrl:
                                                                info.imageUrl ||
                                                                "https://via.placeholder.com/200",
                                                        };
                                                    },
                                                ),
                                            );

                                            router.push({
                                                pathname:
                                                    "/(tabs)/home/list/[type]" as any,
                                                params: {
                                                    title: cat.name,
                                                    playlists:
                                                        JSON.stringify(
                                                            playlists,
                                                        ),
                                                },
                                            });
                                        } catch (error) {
                                            console.error(
                                                "Error loading playlists:",
                                                error,
                                            );
                                        }
                                    }}
                                >
                                    <Image
                                        source={{ uri: cat.img }}
                                        className="w-full h-full absolute opacity-80"
                                    />
                                    <View className="absolute inset-0 bg-black/30" />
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
        </SafeAreaView>
    );
}
