import {
    RecentlyPlayedCard,
    type RecentlyPlayedItem,
} from "@/app/(tabs)/home/components/recently-played/RecentlyPlayedCard";
import { trackService } from "@/services/track/track.service";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const ITEM_HEIGHT = 56;
const IMAGE_SIZE = 56;
const { width } = Dimensions.get("window");
const CARD_WIDTH = width - 32;

export default function RecentlyPlayed() {
    const router = useRouter();
    const [data, setData] = useState<RecentlyPlayedItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadRecentlyPlayed = async () => {
            try {
                setLoading(true);
                const tracks = await trackService.getRecentlyPlayed(3);
                const formatted: RecentlyPlayedItem[] = tracks.map((item) => ({
                    id: item.track._id,
                    title: item.track.name,
                    artistName: item.track.artists.join(", "),
                    image: {
                        uri:
                            item.track.album?.images?.[0]?.url ||
                            "https://picsum.photos/200/200",
                    },
                }));
                setData(formatted);
            } catch (error) {
                console.error("Error loading recently played:", error);
            } finally {
                setLoading(false);
            }
        };

        loadRecentlyPlayed();
    }, []);

    const handleSeeMorePress = async () => {
        try {
            const allTracks = await trackService.getRecentlyPlayed(999);
            const sanitizedData = allTracks.map((item) => ({
                id: item.track._id,
                title: item.track.name,
                imageUrl:
                    item.track.album?.images?.[0]?.url ||
                    "https://picsum.photos/200/200",
                artistName: item.track.artists.join(", "),
                duration: 0,
            }));

            const dataString = JSON.stringify(sanitizedData);

            router.push({
                pathname: `/(tabs)/home/song/list-view` as any,
                params: {
                    title: "Bài hát nghe gần đây",
                    songsData: dataString,
                    sourceType: "recently-played",
                },
            });
        } catch (error) {
            console.error("Error loading all recently played:", error);
        }
    };

    if (loading) {
        return (
            <View className="bg-transparent pt-4 pl-2">
                <View className="flex-row justify-between items-center mb-4 px-4">
                    <Text
                        className="text-white"
                        style={{ fontSize: 24, fontWeight: "bold" }}
                    >
                        Bài hát nghe gần đây
                    </Text>
                </View>
                <View className="px-4 py-8 items-center">
                    <ActivityIndicator size="small" color="#1DB954" />
                </View>
            </View>
        );
    }

    if (data.length === 0) {
        return null;
    }

    return (
        <View className="bg-transparent pt-4 pl-2">
            <View className="flex-row justify-between items-center mb-4 px-4">
                <Text
                    className="text-white"
                    style={{ fontSize: 24, fontWeight: "bold" }}
                >
                    Bài hát nghe gần đây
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

            <View className="px-4">
                {data.map((item) => (
                    <RecentlyPlayedCard
                        key={item.id}
                        item={item}
                        cardWidth={CARD_WIDTH}
                        imageSize={IMAGE_SIZE}
                        itemHeight={ITEM_HEIGHT}
                    />
                ))}
            </View>
        </View>
    );
}
