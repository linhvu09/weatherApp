import { IconSymbol } from "@/components/ui/icon-symbol";
import { artistService } from "@/services/artist/artist.service";
import { FollowingArtist, followingService } from "@/services/following";
import { useFocusEffect } from "@react-navigation/native";
import { Stack, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    Modal,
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

function ArtistCard({
    artist,
    index,
    onUnfollow,
    onPress,
}: {
    artist: FollowingArtist;
    index: number;
    onUnfollow: (id: string) => void;
    onPress: (id: string) => void;
}) {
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
                onPress={() => onPress(artist.id)}
            >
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

function AddArtistModal({
    visible,
    onClose,
    onArtistAdded,
}: {
    visible: boolean;
    onClose: () => void;
    onArtistAdded: () => void;
}) {
    const [topArtists, setTopArtists] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        if (visible) {
            loadTopArtists();
        }
    }, [visible]);

    const loadTopArtists = async () => {
        try {
            setLoading(true);
            const artists = await artistService.getTopArtists(20);
            setTopArtists(artists);
        } catch (error) {
            console.error("Error loading top artists:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleArtistPress = async (artist: any) => {
        try {
            await followingService.followArtist({
                id: artist.id,
                name: artist.name,
                imageUrl:
                    artist.images[0]?.url || "https://via.placeholder.com/200",
            });

            Alert.alert("Thành công", `Đã theo dõi ${artist.name}`);

            onArtistAdded();
            onClose();
        } catch (error) {
            Alert.alert("Lỗi", "Không thể theo dõi nghệ sĩ");
        }
    };

    const filteredArtists = topArtists.filter((artist) =>
        artist.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <SafeAreaView className="flex-1 bg-[#080808]" edges={["top"]}>
                <View className="px-5 pt-3 pb-4">
                    <View className="flex-row items-center mb-4">
                        <TouchableOpacity onPress={onClose} className="mr-4">
                            <IconSymbol name="xmark" size={24} color="#fff" />
                        </TouchableOpacity>
                        <Text className="text-white text-2xl font-bold flex-1">
                            Chọn thêm các nghệ sĩ bạn thích
                        </Text>
                    </View>

                    <View className="flex-row items-center bg-gray-800 rounded-lg px-4 py-3">
                        <IconSymbol
                            name="magnifyingglass"
                            size={20}
                            color="#9ca3af"
                        />
                        <TextInput
                            placeholder="Tìm kiếm"
                            placeholderTextColor="#9ca3af"
                            className="flex-1 ml-3 text-white text-base"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity
                                onPress={() => setSearchQuery("")}
                            >
                                <IconSymbol
                                    name="xmark.circle.fill"
                                    size={20}
                                    color="#9ca3af"
                                />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                <ScrollView className="flex-1 px-5">
                    {loading ? (
                        <View className="py-20 items-center">
                            <ActivityIndicator size="large" color="#1DB954" />
                        </View>
                    ) : (
                        <View className="flex-row flex-wrap justify-between">
                            {filteredArtists.map((artist, index) => (
                                <TouchableOpacity
                                    key={artist.id}
                                    className="w-[30%] items-center mb-6"
                                    onPress={() => handleArtistPress(artist)}
                                    activeOpacity={0.7}
                                >
                                    <Image
                                        source={{
                                            uri:
                                                artist.images[0]?.url ||
                                                "https://via.placeholder.com/200",
                                        }}
                                        className="w-28 h-28 rounded-full mb-2"
                                    />
                                    <Text
                                        className="text-white text-sm text-center px-1"
                                        numberOfLines={2}
                                    >
                                        {artist.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                    <View className="h-32" />
                </ScrollView>

                <View className="px-5 pb-5">
                    <TouchableOpacity
                        className="bg-white rounded-full py-4"
                        onPress={onClose}
                        activeOpacity={0.8}
                    >
                        <Text className="text-black text-center font-bold text-base">
                            Xong
                        </Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </Modal>
    );
}

export default function ArtistsScreen() {
    const router = useRouter();
    const [artists, setArtists] = useState<FollowingArtist[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);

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

    useEffect(() => {
        loadFollowingArtists();
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadFollowingArtists();
        }, []),
    );

    const handleUnfollow = async (artistId: string) => {
        const artist = artists.find((a) => a.id === artistId);
        if (!artist) return;

        Alert.alert(
            "Bỏ theo dõi",
            `Bạn có chắc muốn bỏ theo dõi ${artist.name}?`,
            [
                {
                    text: "Hủy",
                    style: "cancel",
                },
                {
                    text: "Bỏ theo dõi",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await followingService.unfollowArtist(artistId);
                            setArtists((prev) =>
                                prev.filter((a) => a.id !== artistId),
                            );
                            Alert.alert(
                                "Thành công",
                                `Đã bỏ theo dõi ${artist.name}`,
                            );
                        } catch (error) {
                            console.error("Error unfollowing artist:", error);
                            Alert.alert("Lỗi", "Không thể bỏ theo dõi nghệ sĩ");
                        }
                    },
                },
            ],
        );
    };

    const handleArtistPress = (artistId: string) => {
        const artist = artists.find((a) => a.id === artistId);
        if (artist) {
            router.push({
                pathname: `/(tabs)/library/artist/[name]`,
                params: {
                    name: artist.name,
                    img: artist.imageUrl,
                    id: artist.id,
                },
            } as any);
        }
    };

    const handleArtistAdded = () => {
        loadFollowingArtists();
    };

    const filteredArtists = artists.filter((artist) =>
        artist.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    return (
        <SafeAreaView className="flex-1 bg-[#080808]" edges={["top"]}>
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
                        Nghệ Sĩ
                    </Text>
                    <TouchableOpacity
                        onPress={() => setShowAddModal(true)}
                        className="bg-green-600 rounded-lg p-2"
                        activeOpacity={0.8}
                    >
                        <IconSymbol name="plus" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>

                <Text className="text-gray-400 text-sm mb-4">
                    {filteredArtists.length} nghệ sĩ đang theo dõi
                    {searchQuery &&
                        ` • Tìm thấy ${filteredArtists.length} kết quả`}
                </Text>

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
                            <>
                                <Text className="text-gray-500 mt-2 text-center text-sm px-8">
                                    Khám phá và theo dõi nghệ sĩ yêu thích của
                                    bạn
                                </Text>
                                <TouchableOpacity
                                    className="mt-6 bg-green-600 px-8 py-3 rounded-full"
                                    onPress={() => setShowAddModal(true)}
                                    activeOpacity={0.8}
                                >
                                    <Text className="text-white font-semibold text-base">
                                        Thêm Nghệ Sĩ
                                    </Text>
                                </TouchableOpacity>
                            </>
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
                                    onPress={handleArtistPress}
                                />
                            </View>
                        ))}
                    </View>
                )}

                <View className="h-32" />
            </ScrollView>

            <AddArtistModal
                visible={showAddModal}
                onClose={() => setShowAddModal(false)}
                onArtistAdded={handleArtistAdded}
            />
        </SafeAreaView>
    );
}
