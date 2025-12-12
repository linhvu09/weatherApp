import { HorizontalTrackCard } from "@/app/(tabs)/home/components/new-releases/HorizontalTrackCard";
import TrackMenuModal from "@/components/song/TrackMenuModal";
import { playlistService } from "@/services/playlist/playlist.service";
import { SimplifiedTrack } from "@/types/playlist";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    ListRenderItem,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const SPOTIFY_NEW_RELEASES_PLAYLIST_ID = "6jdTMw4K4W55JdRzzrxgei";
const TRACK_CARD_WIDTH = 160;
const CARD_TEXT_HEIGHT = 60;
const CARD_HEIGHT = TRACK_CARD_WIDTH + CARD_TEXT_HEIGHT;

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
    }) => (
        <HorizontalTrackCard
            item={item}
            cardWidth={TRACK_CARD_WIDTH}
            cardHeight={CARD_HEIGHT}
            onMenuPress={handleMenuPress}
        />
    );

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
