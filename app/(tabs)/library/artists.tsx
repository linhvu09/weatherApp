import { artistService } from "@/services";
import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Image,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import Animated, {
    FadeIn,
    FadeInDown,
    FadeInUp,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

interface Artist {
    id: string;
    name: string;
    images: { url: string }[];
    followers?: { total: number };
    followedAt?: string;
}

function ArtistCard({
    artist,
    index,
    onUnfollow,
    onPress,
}: {
    artist: Artist;
    index: number;
    onUnfollow: (id: string) => void;
    onPress: (artist: Artist) => void;
}) {
    const imageUrl =
        artist.images?.[0]?.url || "https://picsum.photos/200/200?random=1";

    return (
        <Animated.View
            entering={FadeInUp.delay(index * 50)
                .springify()
                .damping(15)
                .stiffness(100)}
            className="items-center mb-6"
        >
            <TouchableOpacity
                activeOpacity={0.7}
                className="items-center"
                onPress={() => onPress(artist)}
            >
                <Image
                    source={{ uri: imageUrl }}
                    className="w-32 h-32 rounded-full mb-3"
                />
                <Text
                    className="text-white font-semibold text-base text-center px-2"
                    numberOfLines={2}
                >
                    {artist.name}
                </Text>
                {artist.followers && (
                    <Text className="text-gray-400 text-xs mt-1">
                        {artist.followers.total.toLocaleString()} người theo dõi
                    </Text>
                )}
            </TouchableOpacity>

            <TouchableOpacity
                className="mt-3 px-6 py-2 rounded-full bg-transparent border border-gray-600"
                onPress={() => onUnfollow(artist.id)}
                activeOpacity={0.7}
            >
                <Text className="font-semibold text-sm text-white">
                    Đang Theo Dõi
                </Text>
            </TouchableOpacity>
        </Animated.View>
    );
}

export default function ArtistsScreen() {
    const router = useRouter();
    const [artists, setArtists] = useState<Artist[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadFollowedArtists();
    }, []);

    const loadFollowedArtists = async () => {
        try {
            setLoading(true);
            const followedArtists = await artistService.getFollowedArtists();
            setArtists(followedArtists);

            Toast.show({
                type: "success",
                text1: "Thành công",
                text2: `Đã tải ${followedArtists.length} nghệ sĩ`,
                position: "top",
                visibilityTime: 2000,
            });
        } catch (error: any) {
            console.error("Lỗi tải danh sách nghệ sĩ:", error);
            Toast.show({
                type: "error",
                text1: "Lỗi",
                text2: error.message || "Không thể tải danh sách nghệ sĩ",
                position: "top",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleUnfollow = async (artistId: string) => {
        const artist = artists.find((a) => a.id === artistId);
        if (!artist) return;

        try {
            await artistService.unfollowArtist(artistId);
            setArtists((prev) => prev.filter((a) => a.id !== artistId));

            Toast.show({
                type: "success",
                text1: "Đã bỏ theo dõi",
                text2: `Bạn đã bỏ theo dõi ${artist.name}`,
                position: "bottom",
                visibilityTime: 2000,
            });
        } catch (error: any) {
            Toast.show({
                type: "error",
                text1: "Lỗi",
                text2: error.message || "Không thể bỏ theo dõi nghệ sĩ",
                position: "top",
            });
        }
    };

    const handleArtistPress = (artist: Artist) => {
        router.push(`/(tabs)/library/artist/${artist.name}?id=${artist.id}`);
    };

    const filteredArtists = artists.filter((artist) =>
        artist.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    if (loading) {
        return (
            <SafeAreaView className="flex-1 bg-black items-center justify-center">
                <ActivityIndicator size="large" color="#1DB954" />
                <Text className="text-gray-400 mt-4 text-base">
                    Đang tải...
                </Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
            <Stack.Screen options={{ headerShown: false }} />

            <Animated.View
                entering={FadeInDown.duration(300)}
                className="px-5 pt-3 pb-4"
            >
                <View className="flex-row items-center mb-4">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="mr-4"
                    >
                        <Ionicons name="chevron-back" size={24} color="#fff" />
                    </TouchableOpacity>
                    <Text className="text-white text-2xl font-bold flex-1">
                        Nghệ Sĩ Đang Theo Dõi
                    </Text>
                </View>

                <Text className="text-gray-400 text-sm mb-4">
                    {filteredArtists.length} nghệ sĩ
                    {searchQuery &&
                        ` • Tìm thấy ${filteredArtists.length} kết quả`}
                </Text>

                {/* Search Bar */}
                <View className="flex-row items-center bg-gray-800 rounded-lg px-4 py-3">
                    <Ionicons name="search" size={20} color="#9ca3af" />
                    <TextInput
                        placeholder="Tìm kiếm nghệ sĩ..."
                        placeholderTextColor="#9ca3af"
                        className="flex-1 ml-3 text-white text-base"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery("")}>
                            <Ionicons
                                name="close-circle"
                                size={20}
                                color="#9ca3af"
                            />
                        </TouchableOpacity>
                    )}
                </View>
            </Animated.View>

            <ScrollView
                className="flex-1 px-5"
                showsVerticalScrollIndicator={false}
            >
                {filteredArtists.length === 0 ? (
                    <Animated.View
                        entering={FadeIn.duration(300)}
                        className="flex-1 items-center justify-center py-20"
                    >
                        <View className="bg-neutral-900 rounded-full p-8 mb-6">
                            <Ionicons name="person" size={64} color="#666" />
                        </View>
                        <Text className="text-white text-xl font-bold mb-2">
                            {searchQuery
                                ? "Không tìm thấy nghệ sĩ"
                                : "Chưa theo dõi nghệ sĩ nào"}
                        </Text>
                        <Text className="text-gray-400 text-center text-base px-8">
                            {searchQuery
                                ? "Thử tìm kiếm với từ khóa khác"
                                : "Khám phá và theo dõi nghệ sĩ yêu thích của bạn"}
                        </Text>
                    </Animated.View>
                ) : (
                    <View className="flex-row flex-wrap justify-between">
                        {filteredArtists.map((artist, index) => (
                            <View key={artist.id} className="w-[48%]">
                                <ArtistCard
                                    artist={artist}
                                    index={index}
                                    onUnfollow={handleUnfollow}
                                    onPress={handleArtistPress}
                                />
                            </View>
                        ))}
                    </View>
                )}

                <View className="h-32" />
            </ScrollView>

            <Toast />
        </SafeAreaView>
    );
}
