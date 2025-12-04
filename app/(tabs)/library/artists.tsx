import { IconSymbol } from "@/components/ui/icon-symbol";
import { Stack, useRouter } from "expo-router";
import { useState, useEffect } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import {
    Image,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ActivityIndicator,
} from "react-native";
import Animated, {
    FadeIn,
    FadeInDown,
    FadeInUp,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { followingService, FollowingArtist } from "@/services/following";

function ArtistCard({
    artist,
    index,
    onUnfollow,
}: {
    artist: FollowingArtist;
    index: number;
    onUnfollow: (id: string) => void;
}) {
    return (
        <Animated.View
            entering={FadeInUp.delay(index * 50)
                .springify()
                .damping(15)
                .stiffness(100)}
            className="items-center mb-6"
        >
            <TouchableOpacity activeOpacity={0.7} className="items-center">
                <Image
                    source={{ uri: artist.imageUrl }}
                    className="w-32 h-32 rounded-full mb-3"
                />
                <Text
                    className="text-white font-semibold text-base text-center px-2"
                    numberOfLines={2}
                >
                    {artist.name}
                </Text>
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
    const [artists, setArtists] = useState<FollowingArtist[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);

    // Load danh sách nghệ sĩ đã theo dõi
    const loadFollowingArtists = async () => {
        try {
            setLoading(true);
            const followingArtists =
                await followingService.getFollowingArtists();
            setArtists(followingArtists);
        } catch (error) {
            console.error("Error loading following artists:", error);
        } finally {
            setLoading(false);
        }
    };

    // Load khi component mount
    useEffect(() => {
        loadFollowingArtists();
    }, []);

    // Reload khi focus vào trang
    useFocusEffect(
        useCallback(() => {
            loadFollowingArtists();
        }, []),
    );

    const handleUnfollow = async (artistId: string) => {
        const artist = artists.find((a) => a.id === artistId);
        if (!artist) return;

        Toast.show({
            type: "info",
            text1: "Xác nhận",
            text2: `Bỏ theo dõi ${artist.name}?`,
            position: "top",
            visibilityTime: 3000,
            props: {
                onPress: async () => {
                    try {
                        await followingService.unfollowArtist(artistId);
                        setArtists((prev) =>
                            prev.filter((a) => a.id !== artistId),
                        );
                        Toast.hide();

                        Toast.show({
                            type: "success",
                            text1: "Đã bỏ theo dõi",
                            text2: `Bạn đã bỏ theo dõi ${artist.name}`,
                            position: "bottom",
                            visibilityTime: 2000,
                        });
                    } catch (error) {
                        console.error("Error unfollowing artist:", error);
                        Toast.show({
                            type: "error",
                            text1: "Lỗi",
                            text2: "Không thể bỏ theo dõi nghệ sĩ",
                            position: "bottom",
                            visibilityTime: 2000,
                        });
                    }
                },
            },
        });
    };

    const filteredArtists = artists.filter((artist) =>
        artist.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );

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
                        <IconSymbol
                            name="chevron.left"
                            size={24}
                            color="#fff"
                        />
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
                    <IconSymbol
                        name="magnifyingglass"
                        size={20}
                        color="#9ca3af"
                    />
                    <TextInput
                        placeholder="Tìm kiếm nghệ sĩ..."
                        placeholderTextColor="#9ca3af"
                        className="flex-1 ml-3 text-white text-base"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery("")}>
                            <IconSymbol
                                name="xmark.circle.fill"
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
                {loading ? (
                    <View className="flex-1 items-center justify-center py-20">
                        <ActivityIndicator size="large" color="#1DB954" />
                        <Text className="text-gray-400 mt-4">Đang tải...</Text>
                    </View>
                ) : filteredArtists.length === 0 ? (
                    <Animated.View
                        entering={FadeIn.duration(300)}
                        className="flex-1 items-center justify-center py-20"
                    >
                        <IconSymbol name="person.2" size={64} color="#666" />
                        <Text className="text-gray-400 mt-4 text-center text-base">
                            {searchQuery
                                ? "Không tìm thấy nghệ sĩ"
                                : "Bạn chưa theo dõi nghệ sĩ nào"}
                        </Text>
                        {!searchQuery && (
                            <Text className="text-gray-500 mt-2 text-center text-sm px-8">
                                Khám phá và theo dõi nghệ sĩ yêu thích của bạn
                            </Text>
                        )}
                    </Animated.View>
                ) : (
                    <View className="flex-row flex-wrap justify-between">
                        {filteredArtists.map((artist, index) => (
                            <View key={artist.id} className="w-[48%]">
                                <ArtistCard
                                    artist={artist}
                                    index={index}
                                    onUnfollow={handleUnfollow}
                                />
                            </View>
                        ))}
                    </View>
                )}

                <View className="h-32" />
            </ScrollView>

            {/* Toast Component */}
            <Toast />
        </SafeAreaView>
    );
}
