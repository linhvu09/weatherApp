import TrackMenuModal from "@/components/song/TrackMenuModal";
import { playlistService } from "@/services/playlist/playlist.service";
import { SimplifiedTrack } from "@/types/playlist";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    FlatList,
    ImageBackground,
    ListRenderItem,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const SPOTIFY_NEW_RELEASES_PLAYLIST_ID = "6jdTMw4K4W55JdRzzrxgei";
const TRACK_CARD_WIDTH = 160;
const CARD_TEXT_HEIGHT = 60;
const CARD_HEIGHT = TRACK_CARD_WIDTH + CARD_TEXT_HEIGHT;

export function HorizontalTrackCard({
    item,
    onMenuPress,
}: {
    item: SimplifiedTrack;
    onMenuPress: (item: SimplifiedTrack) => void;
}) {
    const imageUrl =
        item.imageUrl || "https://via.placeholder.com/160.png?text=No+Image";
    const artistName = item.artistName || "Unknown Artist";
    const title = item.title || "Unknown Title";

    const scaleAnim = useRef(new Animated.Value(1)).current;
    const brightnessAnim = useRef(new Animated.Value(0)).current;
    const shadowAnim = useRef(new Animated.Value(2)).current;

    const onPressIn = () => {
        Animated.parallel([
            Animated.spring(scaleAnim, {
                toValue: 1.03,
                friction: 7,
                tension: 50,
                useNativeDriver: true,
            }),
            Animated.timing(brightnessAnim, {
                toValue: 0.05,
                duration: 200,
                useNativeDriver: true,
            }),
            Animated.timing(shadowAnim, {
                toValue: 8,
                duration: 200,
                useNativeDriver: false,
            }),
        ]).start();
    };

    const onPressOut = () => {
        Animated.parallel([
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 7,
                tension: 50,
                useNativeDriver: true,
            }),
            Animated.timing(brightnessAnim, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
            }),
            Animated.timing(shadowAnim, {
                toValue: 2,
                duration: 200,
                useNativeDriver: false,
            }),
        ]).start();
    };

    const brightness = brightnessAnim.interpolate({
        inputRange: [0, 0.1],
        outputRange: [1, 1.05],
    });

    return (
        <Animated.View
            style={{
                marginHorizontal: 8,
                borderRadius: 20,
                borderWidth: 1.5,
                borderColor: "rgba(255,255,255,0.2)",
                overflow: "hidden",
                shadowColor: "#fff",
                shadowOpacity: 0.15,
                shadowRadius: shadowAnim,
                shadowOffset: { width: 0, height: shadowAnim },
            }}
        >
            <Animated.View
                style={{
                    flex: 1,
                    transform: [{ scale: scaleAnim }, { scale: brightness }],
                }}
            >
                <TouchableOpacity
                    style={{ width: TRACK_CARD_WIDTH, height: CARD_HEIGHT }}
                    activeOpacity={0.9}
                    onPressIn={onPressIn}
                    onPressOut={onPressOut}
                >
                    <ImageBackground
                        source={{ uri: imageUrl }}
                        style={{ width: "100%", height: TRACK_CARD_WIDTH }}
                        imageStyle={{ borderRadius: 20 }}
                    >
                        <LinearGradient
                            colors={["rgba(255,255,255,0.15)", "transparent"]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={{
                                position: "absolute",
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                borderRadius: 20,
                            }}
                        />

                        <TouchableOpacity
                            onPress={() => onMenuPress(item)}
                            style={{
                                position: "absolute",
                                top: 6,
                                right: 6,
                                width: 28,
                                height: 40,
                                backgroundColor: "rgba(0,0,0,0.4)",
                                borderRadius: 14,
                                justifyContent: "center",
                                alignItems: "center",
                            }}
                        >
                            <Ionicons
                                name="ellipsis-vertical"
                                size={20}
                                color="white"
                            />
                        </TouchableOpacity>
                    </ImageBackground>

                    <View
                        style={{
                            height: CARD_TEXT_HEIGHT,
                            justifyContent: "center",
                            paddingHorizontal: 8,
                        }}
                    >
                        <Text
                            style={{
                                color: "white",
                                fontSize: 14,
                                fontWeight: "700",
                                textShadowColor: "rgba(0,0,0,0.3)",
                                textShadowOffset: { width: 0, height: 1 },
                                textShadowRadius: 4,
                            }}
                            numberOfLines={1}
                        >
                            {title}
                        </Text>
                        <Text
                            style={{
                                color: "#AAAAAA",
                                fontSize: 12,
                                marginTop: 2,
                                textShadowColor: "rgba(0,0,0,0.2)",
                                textShadowOffset: { width: 0, height: 1 },
                                textShadowRadius: 3,
                            }}
                            numberOfLines={1}
                        >
                            {artistName}
                        </Text>
                    </View>
                </TouchableOpacity>
            </Animated.View>
        </Animated.View>
    );
}
export default function NewReleases() {
    const router = useRouter();
    const [previewData, setPreviewData] = useState<SimplifiedTrack[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedTrack, setSelectedTrack] = useState<any>(null);
    const [menuVisible, setMenuVisible] = useState(false);

    useEffect(() => {
        const fetchPreview = async () => {
            setIsLoading(true);
            try {
                const result = await playlistService.getPlaylistTracksWithTotal(
                    SPOTIFY_NEW_RELEASES_PLAYLIST_ID,
                );
                setPreviewData(result.tracks.slice(0, 5));
            } catch (e) {
                console.error("Failed to fetch new release preview:", e);
                setPreviewData([]);
            } finally {
                setIsLoading(false);
            }
        };
        fetchPreview();
    }, []);

    const handleSeeMorePress = () => {
        router.push({
            pathname: `/(tabs)/home/song/list-view` as any,
            params: {
                title: "Bài hát mới ra mắt",
                playlistId: SPOTIFY_NEW_RELEASES_PLAYLIST_ID,
                sourceType: "new-releases",
            },
        });
    };

    const handleMenuPress = (song: SimplifiedTrack) => {
        setSelectedTrack({
            id: song.id,
            name: song.title,
            artists: [{ name: song.artistName }],
            album: { images: [{ url: song.imageUrl }] },
            duration_ms: song.duration,
        });
        setMenuVisible(true);
    };

    const renderHorizontalTrack: ListRenderItem<SimplifiedTrack> = ({
        item,
    }) => <HorizontalTrackCard item={item} onMenuPress={handleMenuPress} />;

    return (
        <View style={{ paddingVertical: 16 }}>
            <View className="flex-row justify-between items-center mb-4 px-4">
                <Text
                    className="text-white"
                    style={{
                        fontSize: 24,
                        fontWeight: "bold",
                        paddingLeft: 6,
                    }}
                >
                    Bài hát mới ra mắt
                </Text>

                <TouchableOpacity
                    onPress={handleSeeMorePress}
                    className="flex-row items-center py-1 pr-1"
                    activeOpacity={0.6}
                >
                    <Text className="text-gray-400 text-sm font-semibold mr-1">
                        Xem tất cả
                    </Text>
                    <Ionicons
                        name="chevron-forward"
                        size={16}
                        color="rgb(156 163 175)"
                    />
                </TouchableOpacity>
            </View>

            {isLoading ? (
                <ActivityIndicator
                    size="large"
                    color="#AAA"
                    style={{ marginVertical: 40 }}
                />
            ) : (
                <FlatList
                    data={previewData}
                    renderItem={renderHorizontalTrack}
                    keyExtractor={(item) => item.id}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: 15 }}
                />
            )}

            <TrackMenuModal
                visible={menuVisible}
                track={selectedTrack}
                onClose={() => setMenuVisible(false)}
            />
        </View>
    );
}
