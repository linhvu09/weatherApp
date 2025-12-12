import { followingService } from "@/services";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Image,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const { width } = Dimensions.get("window");
const itemWidth = (width - 80) / 3; // 3 columns with padding

export function TopArtists() {
    const [topArtists, setTopArtists] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useFocusEffect(
        useCallback(() => {
            loadTopArtists();
        }, []),
    );

    const loadTopArtists = async () => {
        try {
            setLoading(true);
            const artists = await followingService.getFollowingArtists();
            setTopArtists(artists.slice(0, 6));
        } catch (error) {
            console.error("Load top artists error:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <View className="px-5 mb-8">
                <Text className="text-white text-xl font-bold mb-4">
                    🎤 Nghệ sĩ yêu thích
                </Text>
                <View className="bg-[#1a1a1a] rounded-2xl p-4 items-center justify-center h-[200px]">
                    <ActivityIndicator color="#1DB954" />
                </View>
            </View>
        );
    }

    if (topArtists.length === 0) {
        return (
            <View className="px-5 mb-8">
                <Text className="text-white text-xl font-bold mb-4">
                    🎤 Nghệ sĩ yêu thích
                </Text>
                <View className="bg-[#1a1a1a] rounded-2xl p-6 items-center border border-[#2a2a2a]">
                    <Ionicons name="person-add" size={48} color="#444" />
                    <Text className="text-gray-400 text-sm mt-3 text-center">
                        Chưa có nghệ sĩ yêu thích{"\n"}Hãy theo dõi nghệ sĩ để
                        xem ở đây!
                    </Text>
                </View>
            </View>
        );
    }

    return (
        <View className="px-5 mb-8">
            <View className="flex-row items-center justify-between mb-4">
                <Text className="text-white text-xl font-bold">
                    🎤 Nghệ sĩ yêu thích
                </Text>
                <TouchableOpacity activeOpacity={0.7}>
                    <Text className="text-[#1DB954] text-sm font-semibold">
                        Xem tất cả
                    </Text>
                </TouchableOpacity>
            </View>

            <View className="flex-row flex-wrap justify-between">
                {topArtists.map((artist, index) => (
                    <TouchableOpacity
                        key={artist.id}
                        className="mb-4 items-center"
                        style={{ width: itemWidth }}
                        activeOpacity={0.8}
                    >
                        <Image
                            source={{
                                uri:
                                    artist.imageUrl ||
                                    "https://via.placeholder.com/100",
                            }}
                            className="w-20 h-20 rounded-full bg-neutral-800"
                        />
                        <Text
                            className="text-white text-xs mt-2 text-center font-medium"
                            numberOfLines={2}
                        >
                            {artist.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}
