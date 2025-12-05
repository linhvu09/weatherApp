import { CreatePlaylistModal } from "@/components/library/CreatePlaylistModal";
import { PlaylistCard } from "@/components/library/playlistCard";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { playlistService } from "@/services/playlist/playlist.service";
import { Playlist } from "@/types/playlist";
import { Stack, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

export default function PlaylistsScreen() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<"my" | "followed">("my");
    const [myPlaylists, setMyPlaylists] = useState<Playlist[]>([]);
    const [followedPlaylists, setFollowedPlaylists] = useState<any[]>([]); // ✅ Dùng FollowedPlaylist[]
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [showCreateModal, setShowCreateModal] = useState(false);

    useEffect(() => {
        loadPlaylists();
    }, []);

    const loadPlaylists = async (showToast = false) => {
        try {
            setLoading(true);

            const [myData, followedLocalData] = await Promise.all([
                playlistService.getUserPlaylists(), // Backend playlists của user
                playlistService.getLocalFollowedPlaylists(), // AsyncStorage followed playlists
            ]);

            setMyPlaylists(Array.isArray(myData) ? myData : []);

            const formattedFollowed = followedLocalData.map((fp) => ({
                _id: fp.id,
                name: fp.name,
                coverImage: fp.imageUrl,
                owner: fp.owner,
                followedAt: fp.followedAt,
            }));

            setFollowedPlaylists(formattedFollowed);

            if (showToast) {
                Toast.show({
                    type: "success",
                    text1: "Đã cập nhật",
                    text2: `${myData.length + formattedFollowed.length} playlist`,
                    position: "bottom",
                    visibilityTime: 1500,
                });
            }
        } catch (error: any) {
            console.error("Lỗi khi tải danh sách playlist:", error);
            setMyPlaylists([]);
            setFollowedPlaylists([]);

            Toast.show({
                type: "error",
                text1: "Lỗi",
                text2: error.message || "Không thể tải playlist",
                position: "bottom",
                visibilityTime: 2000,
            });
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        loadPlaylists(true);
    }, []);

    const handleCreatePlaylist = () => {
        setShowCreateModal(true);
    };

    const handlePlaylistCreated = () => {
        loadPlaylists();
        Toast.show({
            type: "success",
            text1: "Thành công",
            text2: "Playlist đã được tạo",
            position: "bottom",
            visibilityTime: 2000,
        });
    };

    const handlePlaylistDeleted = () => {
        loadPlaylists();
        Toast.show({
            type: "success",
            text1: "Đã xóa",
            text2: "Playlist đã được xóa khỏi thư viện",
            position: "bottom",
            visibilityTime: 2000,
        });
    };

    const handlePlaylistUnfollowed = async (playlistId: string) => {
        try {
            await playlistService.unfollowPlaylist(playlistId);
            loadPlaylists();
            Toast.show({
                type: "info",
                text1: "Đã bỏ theo dõi",
                text2: "Playlist đã được xóa khỏi danh sách theo dõi",
                position: "bottom",
                visibilityTime: 2000,
            });
        } catch (error) {
            console.error("Error unfollowing playlist:", error);
            Toast.show({
                type: "error",
                text1: "Lỗi",
                text2: "Không thể bỏ theo dõi playlist",
                position: "bottom",
                visibilityTime: 2000,
            });
        }
    };

    const currentPlaylists =
        activeTab === "my" ? myPlaylists : followedPlaylists;
    const totalCount = myPlaylists.length + followedPlaylists.length;

    const filteredPlaylists = (currentPlaylists || []).filter((playlist) =>
        playlist.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    return (
        <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
            <Stack.Screen options={{ headerShown: false }} />

            {/* Header */}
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
                        Danh Sách Phát
                    </Text>
                    <TouchableOpacity
                        onPress={() => loadPlaylists(true)}
                        className="ml-2"
                        disabled={loading}
                    >
                        <IconSymbol
                            name="arrow.clockwise"
                            size={22}
                            color={loading ? "#666" : "#1DB954"}
                        />
                    </TouchableOpacity>
                </View>

                <Text className="text-gray-400 text-sm mb-4">
                    {totalCount} playlist ({myPlaylists.length} đã tạo,{" "}
                    {followedPlaylists.length} đang theo dõi)
                </Text>

                <View className="flex-row items-center gap-3">
                    <View className="flex-1 flex-row items-center bg-gray-800 rounded-lg px-4 py-3">
                        <IconSymbol
                            name="magnifyingglass"
                            size={20}
                            color="#9ca3af"
                        />
                        <TextInput
                            placeholder="Tìm kiếm playlist"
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
                    <TouchableOpacity
                        className="bg-green-600 rounded-lg p-3"
                        onPress={handleCreatePlaylist}
                        activeOpacity={0.8}
                    >
                        <IconSymbol name="plus" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>

                {/* Filter Tabs */}
                <View className="flex-row items-center mt-4 gap-4">
                    <TouchableOpacity onPress={() => setActiveTab("my")}>
                        <View className="pb-2">
                            <Text
                                className={`text-sm font-semibold ${
                                    activeTab === "my"
                                        ? "text-green-500"
                                        : "text-gray-400"
                                }`}
                            >
                                Của Tôi ({myPlaylists.length})
                            </Text>
                            {activeTab === "my" && (
                                <Animated.View
                                    entering={FadeIn.duration(200)}
                                    className="h-0.5 bg-green-500 mt-1 rounded-full"
                                />
                            )}
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setActiveTab("followed")}>
                        <View className="pb-2">
                            <Text
                                className={`text-sm font-semibold ${
                                    activeTab === "followed"
                                        ? "text-green-500"
                                        : "text-gray-400"
                                }`}
                            >
                                Đang Theo Dõi ({followedPlaylists.length})
                            </Text>
                            {activeTab === "followed" && (
                                <Animated.View
                                    entering={FadeIn.duration(200)}
                                    className="h-0.5 bg-green-500 mt-1 rounded-full"
                                />
                            )}
                        </View>
                    </TouchableOpacity>
                </View>
            </Animated.View>

            {/* Playlist Grid */}
            <ScrollView
                className="flex-1 px-5"
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#1DB954"
                        colors={["#1DB954"]}
                    />
                }
            >
                {loading && !refreshing ? (
                    <View className="flex-1 items-center justify-center py-20">
                        <ActivityIndicator size="large" color="#1DB954" />
                        <Text className="text-gray-400 mt-4">
                            Đang tải playlist...
                        </Text>
                    </View>
                ) : filteredPlaylists.length === 0 ? (
                    <Animated.View
                        entering={FadeIn.duration(300)}
                        className="flex-1 items-center justify-center py-20"
                    >
                        <IconSymbol
                            name="music.note.list"
                            size={64}
                            color="#666"
                        />
                        <Text className="text-gray-400 mt-4 text-center text-base">
                            {searchQuery
                                ? "Không tìm thấy playlist"
                                : activeTab === "my"
                                  ? "Bạn chưa tạo playlist nào"
                                  : "Bạn chưa theo dõi playlist nào"}
                        </Text>
                        {activeTab === "my" && !searchQuery && (
                            <TouchableOpacity
                                className="mt-6 bg-green-600 px-8 py-3 rounded-full"
                                onPress={handleCreatePlaylist}
                                activeOpacity={0.8}
                            >
                                <Text className="text-white font-semibold text-base">
                                    Tạo Playlist Đầu Tiên
                                </Text>
                            </TouchableOpacity>
                        )}
                    </Animated.View>
                ) : (
                    <View className="flex-row flex-wrap justify-between">
                        {filteredPlaylists.map((playlist, index) => (
                            <PlaylistCard
                                key={`${playlist._id}-${index}`}
                                playlist={playlist}
                                type={activeTab}
                                index={index}
                                onDelete={handlePlaylistDeleted}
                                onUnfollow={() =>
                                    handlePlaylistUnfollowed(playlist._id)
                                }
                            />
                        ))}
                    </View>
                )}

                <View className="h-32" />
            </ScrollView>

            <CreatePlaylistModal
                visible={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSuccess={handlePlaylistCreated}
            />

            <Toast />
        </SafeAreaView>
    );
}
