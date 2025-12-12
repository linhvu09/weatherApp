import { PlaylistCard } from "@/app/(tabs)/library/components/playlistCard";
import { PlaylistFormModal } from "@/components/playlist/PlaylistFormModal";
import { playlistService } from "@/services/playlist/playlist.service";
import { Playlist } from "@/types/playlist";
import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Image,
    Modal,
    RefreshControl,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import Animated, { FadeIn, FadeInUp, FadeOut } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

type ViewMode = "grid" | "list";

export default function PlaylistsScreen() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<"my" | "followed">("my");
    const [myPlaylists, setMyPlaylists] = useState<Playlist[]>([]);
    const [followedPlaylists, setFollowedPlaylists] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [viewMode, setViewMode] = useState<ViewMode>("grid");
    const [selectedPlaylist, setSelectedPlaylist] = useState<any | null>(null);
    const [showMenu, setShowMenu] = useState(false);

    useEffect(() => {
        loadPlaylists();
    }, []);

    const loadPlaylists = async () => {
        try {
            setLoading(true);

            const [myData, followedLocalData] = await Promise.all([
                playlistService.getUserPlaylists(),
                playlistService.getLocalFollowedPlaylists(),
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
        } catch (error: any) {
            console.error("Lỗi khi tải danh sách playlist:", error);
            setMyPlaylists([]);
            setFollowedPlaylists([]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        loadPlaylists();
    }, []);

    const handleCreatePlaylist = () => {
        setShowCreateModal(true);
    };

    const handlePlaylistCreated = () => {
        loadPlaylists();
    };

    const handlePlaylistDeleted = () => {
        loadPlaylists();
    };

    const handleDeletePlaylist = async (playlistId: string) => {
        try {
            await playlistService.deletePlaylist(playlistId);
            setMyPlaylists((prev) => prev.filter((p) => p._id !== playlistId));
            setShowMenu(false);
        } catch (error) {
            console.error("Error deleting playlist:", error);
        }
    };

    const handlePlaylistUnfollowed = async (playlistId: string) => {
        try {
            await playlistService.unfollowPlaylist(playlistId);
            setFollowedPlaylists((prev) =>
                prev.filter((p) => p._id !== playlistId),
            );
            setShowMenu(false);
        } catch (error) {
            console.error("Error unfollowing playlist:", error);
        }
    };

    const handleMorePress = (playlist: any) => {
        setSelectedPlaylist(playlist);
        setShowMenu(true);
    };

    const currentPlaylists =
        activeTab === "my" ? myPlaylists : followedPlaylists;
    const totalCount = myPlaylists.length + followedPlaylists.length;

    const filteredPlaylists = (currentPlaylists || []).filter((playlist) =>
        playlist.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    const PlaylistListItem = ({
        playlist,
        index,
    }: {
        playlist: any;
        index: number;
    }) => (
        <Animated.View
            entering={FadeInUp.delay(index * 30)
                .duration(300)
                .springify()}
        >
            <TouchableOpacity
                onPress={() =>
                    router.push(
                        `/(tabs)/library/playlist/${playlist._id}` as any,
                    )
                }
                className="flex-row items-center px-6 py-3 active:bg-neutral-900"
            >
                <View className="w-16 h-16 bg-neutral-800 rounded-lg mr-4 overflow-hidden">
                    {playlist.coverImage ? (
                        <Image
                            source={{ uri: playlist.coverImage }}
                            className="w-full h-full"
                        />
                    ) : (
                        <View className="w-full h-full items-center justify-center">
                            <Ionicons
                                name="musical-notes"
                                size={28}
                                color="#1DB954"
                            />
                        </View>
                    )}
                </View>
                <View className="flex-1">
                    <Text
                        className="text-white font-semibold text-base mb-1"
                        numberOfLines={1}
                    >
                        {playlist.name}
                    </Text>
                    <Text className="text-gray-400 text-sm" numberOfLines={1}>
                        {playlist.owner?.username || "Playlist"}
                    </Text>
                </View>
                <TouchableOpacity
                    className="p-2"
                    onPress={() => handleMorePress(playlist)}
                >
                    <Ionicons name="ellipsis-vertical" size={20} color="#fff" />
                </TouchableOpacity>
            </TouchableOpacity>
        </Animated.View>
    );

    return (
        <SafeAreaView className="flex-1 bg-[#080808]" edges={["top"]}>
            <Stack.Screen options={{ headerShown: false }} />

            {/* Header */}
            <View className="px-6 py-4">
                <View className="flex-row items-center justify-between mb-4">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 h-10 items-center justify-center rounded-full bg-neutral-900"
                    >
                        <Ionicons name="chevron-back" size={24} color="#fff" />
                    </TouchableOpacity>
                    <Text className="text-white text-xl font-bold">
                        Danh Sách Phát
                    </Text>
                    <View className="w-10" />
                </View>

                {/* Search Bar */}
                <View className="flex-row items-center bg-neutral-900 rounded-full px-4 py-3 mb-4">
                    <Ionicons name="search" size={20} color="#666" />
                    <TextInput
                        placeholder="Tìm kiếm playlist"
                        placeholderTextColor="#666"
                        className="flex-1 ml-3 text-white text-base"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery("")}>
                            <Ionicons
                                name="close-circle"
                                size={20}
                                color="#666"
                            />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Stats & Controls */}
                <View className="flex-row items-center justify-between mb-4">
                    <View>
                        <Text className="text-gray-400 text-sm">
                            {totalCount} playlist
                        </Text>
                        <Text className="text-gray-500 text-xs mt-0.5">
                            {myPlaylists.length} đã tạo,{" "}
                            {followedPlaylists.length} theo dõi
                        </Text>
                    </View>

                    <View className="flex-row gap-3">
                        <TouchableOpacity
                            onPress={handleCreatePlaylist}
                            className="bg-green-500 rounded-full w-12 h-12 items-center justify-center"
                            style={{
                                shadowColor: "#1DB954",
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.3,
                                shadowRadius: 8,
                                elevation: 5,
                            }}
                        >
                            <Ionicons name="add" size={28} color="#000" />
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() =>
                                setViewMode(
                                    viewMode === "grid" ? "list" : "grid",
                                )
                            }
                            className="bg-neutral-800 rounded-full w-12 h-12 items-center justify-center border border-neutral-700"
                        >
                            <Ionicons
                                name={viewMode === "grid" ? "list" : "grid"}
                                size={20}
                                color="#fff"
                            />
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => loadPlaylists()}
                            className="bg-neutral-800 rounded-full w-12 h-12 items-center justify-center border border-neutral-700"
                            disabled={loading}
                        >
                            <Ionicons
                                name="refresh"
                                size={20}
                                color={loading ? "#666" : "#fff"}
                            />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Filter Tabs */}
                <View className="flex-row items-center gap-6">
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
            </View>

            {/* Playlist Content */}
            <ScrollView
                className="flex-1"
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
                        <Text className="text-gray-400 mt-4 text-base">
                            Đang tải playlist...
                        </Text>
                    </View>
                ) : filteredPlaylists.length === 0 ? (
                    <Animated.View
                        entering={FadeInUp.duration(300)}
                        className="flex-1 items-center justify-center py-20 px-6"
                    >
                        <View className="bg-neutral-900 rounded-full p-8 mb-6">
                            <Ionicons
                                name={
                                    searchQuery
                                        ? "search-outline"
                                        : "musical-notes-outline"
                                }
                                size={64}
                                color="#666"
                            />
                        </View>
                        <Text className="text-white text-xl font-bold mb-2">
                            {searchQuery
                                ? "Không tìm thấy"
                                : activeTab === "my"
                                  ? "Chưa có playlist"
                                  : "Chưa theo dõi playlist"}
                        </Text>
                        <Text className="text-gray-400 text-center text-base mb-6">
                            {searchQuery
                                ? "Thử tìm kiếm với từ khóa khác"
                                : activeTab === "my"
                                  ? "Tạo playlist đầu tiên của bạn"
                                  : "Theo dõi playlist để xem ở đây"}
                        </Text>
                        {activeTab === "my" && !searchQuery && (
                            <TouchableOpacity
                                className="bg-green-500 px-8 py-3 rounded-full"
                                onPress={handleCreatePlaylist}
                                activeOpacity={0.8}
                            >
                                <Text className="text-black font-bold text-base">
                                    Tạo Playlist
                                </Text>
                            </TouchableOpacity>
                        )}
                    </Animated.View>
                ) : viewMode === "grid" ? (
                    <View className="flex-row flex-wrap justify-between px-5">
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
                ) : (
                    <View>
                        {filteredPlaylists.map((playlist, index) => (
                            <PlaylistListItem
                                key={`${playlist._id}-${index}`}
                                playlist={playlist}
                                index={index}
                            />
                        ))}
                    </View>
                )}

                <View className="h-24" />
            </ScrollView>

            {/* Bottom Sheet Menu */}
            <Modal
                visible={showMenu}
                transparent
                animationType="fade"
                onRequestClose={() => setShowMenu(false)}
            >
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => setShowMenu(false)}
                    className="flex-1 bg-black/80"
                >
                    <View className="flex-1 justify-end">
                        <Animated.View
                            entering={FadeIn.duration(200)}
                            exiting={FadeOut.duration(200)}
                        >
                            <TouchableOpacity
                                activeOpacity={1}
                                className="bg-neutral-900 rounded-t-3xl px-6 py-6"
                            >
                                {selectedPlaylist && (
                                    <>
                                        {/* Playlist Info */}
                                        <View className="flex-row items-center mb-6 pb-6 border-b border-neutral-800">
                                            <View className="w-14 h-14 bg-neutral-800 rounded-lg mr-4 overflow-hidden">
                                                {selectedPlaylist.coverImage ? (
                                                    <Image
                                                        source={{
                                                            uri: selectedPlaylist.coverImage,
                                                        }}
                                                        className="w-full h-full"
                                                    />
                                                ) : (
                                                    <View className="w-full h-full items-center justify-center">
                                                        <Ionicons
                                                            name="musical-notes"
                                                            size={24}
                                                            color="#1DB954"
                                                        />
                                                    </View>
                                                )}
                                            </View>
                                            <View className="flex-1">
                                                <Text
                                                    className="text-white font-semibold text-base mb-1"
                                                    numberOfLines={1}
                                                >
                                                    {selectedPlaylist.name}
                                                </Text>
                                                <Text
                                                    className="text-gray-400 text-sm"
                                                    numberOfLines={1}
                                                >
                                                    {selectedPlaylist.owner
                                                        ?.username ||
                                                        "Playlist"}
                                                </Text>
                                            </View>
                                        </View>

                                        {/* Menu Options */}
                                        {activeTab === "my" ? (
                                            <TouchableOpacity
                                                onPress={() =>
                                                    handleDeletePlaylist(
                                                        selectedPlaylist._id,
                                                    )
                                                }
                                                className="flex-row items-center py-4 px-4 rounded-xl bg-red-500/10 mb-3"
                                            >
                                                <View className="w-10 h-10 bg-red-500/20 rounded-full items-center justify-center mr-4">
                                                    <Ionicons
                                                        name="trash"
                                                        size={20}
                                                        color="#ef4444"
                                                    />
                                                </View>
                                                <Text className="text-red-500 font-semibold text-base">
                                                    Xóa playlist
                                                </Text>
                                            </TouchableOpacity>
                                        ) : (
                                            <TouchableOpacity
                                                onPress={() =>
                                                    handlePlaylistUnfollowed(
                                                        selectedPlaylist._id,
                                                    )
                                                }
                                                className="flex-row items-center py-4 px-4 rounded-xl bg-orange-500/10 mb-3"
                                            >
                                                <View className="w-10 h-10 bg-orange-500/20 rounded-full items-center justify-center mr-4">
                                                    <Ionicons
                                                        name="person-remove"
                                                        size={20}
                                                        color="#f97316"
                                                    />
                                                </View>
                                                <Text className="text-orange-500 font-semibold text-base">
                                                    Hủy theo dõi
                                                </Text>
                                            </TouchableOpacity>
                                        )}

                                        <TouchableOpacity
                                            onPress={() => {
                                                setShowMenu(false);
                                                router.push(
                                                    `/(tabs)/library/playlist/${selectedPlaylist._id}` as any,
                                                );
                                            }}
                                            className="flex-row items-center py-4 px-4 rounded-xl bg-neutral-800 mb-3"
                                        >
                                            <View className="w-10 h-10 bg-green-500/20 rounded-full items-center justify-center mr-4">
                                                <Ionicons
                                                    name="play"
                                                    size={20}
                                                    color="#1DB954"
                                                />
                                            </View>
                                            <Text className="text-white font-medium text-base">
                                                Mở playlist
                                            </Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            onPress={() => setShowMenu(false)}
                                            className="py-4 px-4 rounded-xl bg-neutral-800 items-center mt-2"
                                        >
                                            <Text className="text-gray-400 font-medium text-base">
                                                Đóng
                                            </Text>
                                        </TouchableOpacity>
                                    </>
                                )}
                            </TouchableOpacity>
                        </Animated.View>
                    </View>
                </TouchableOpacity>
            </Modal>

            <PlaylistFormModal
                visible={showCreateModal}
                mode="create"
                onClose={() => setShowCreateModal(false)}
                onSuccess={handlePlaylistCreated}
            />
        </SafeAreaView>
    );
}
