import { CreatePlaylistModal } from "@/components/library/CreatePlaylistModal";
import { PlaylistCard } from "@/components/library/playlistCard";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { playlistService } from "@/services/playlist/playlist.service";
import { Playlist } from "@/types/playlist";
import { Stack, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PlaylistsScreen() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<"my" | "followed">("my");
    const [myPlaylists, setMyPlaylists] = useState<Playlist[]>([]);
    const [followedPlaylists, setFollowedPlaylists] = useState<Playlist[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [showCreateModal, setShowCreateModal] = useState(false);

    useEffect(() => {
        loadPlaylists();
    }, []);

    const loadPlaylists = async () => {
        try {
            setLoading(true);
            const [myData, followedData] = await Promise.all([
                playlistService.getUserPlaylists(),
                playlistService.getFollowedPlaylists(),
            ]);
            setMyPlaylists(Array.isArray(myData) ? myData : []);
            setFollowedPlaylists(
                Array.isArray(followedData) ? followedData : [],
            );
        } catch (error) {
            console.error("Error loading playlists:", error);
            setMyPlaylists([]);
            setFollowedPlaylists([]);
        } finally {
            setLoading(false);
        }
    };

    const handleCreatePlaylist = () => {
        setShowCreateModal(true);
    };

    const handlePlaylistCreated = () => {
        loadPlaylists();
    };

    const handlePlaylistDeleted = () => {
        loadPlaylists();
    };

    const handlePlaylistUnfollowed = () => {
        loadPlaylists();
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
                    <Text className="text-white text-2xl font-bold">
                        Playlists
                    </Text>
                </View>

                <Text className="text-gray-400 text-sm mb-4">
                    {totalCount} playlists ({myPlaylists.length} created,{" "}
                    {followedPlaylists.length} followed)
                </Text>

                {/* Search Bar & Add Button */}
                <View className="flex-row items-center gap-3">
                    <View className="flex-1 flex-row items-center bg-gray-800 rounded-lg px-4 py-3">
                        <IconSymbol
                            name="magnifyingglass"
                            size={20}
                            color="#9ca3af"
                        />
                        <TextInput
                            placeholder="Search playlists"
                            placeholderTextColor="#9ca3af"
                            className="flex-1 ml-3 text-white text-base"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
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
                                My Playlists ({myPlaylists.length})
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
                                Followed ({followedPlaylists.length})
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
            >
                {loading ? (
                    <View className="flex-1 items-center justify-center py-20">
                        <ActivityIndicator size="large" color="#1DB954" />
                        <Text className="text-gray-400 mt-4">
                            Loading playlists...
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
                                ? "No playlists found"
                                : activeTab === "my"
                                  ? "You haven't created any playlists yet"
                                  : "You haven't followed any playlists yet"}
                        </Text>
                        {activeTab === "my" && !searchQuery && (
                            <TouchableOpacity
                                className="mt-6 bg-green-600 px-8 py-3 rounded-full"
                                onPress={handleCreatePlaylist}
                                activeOpacity={0.8}
                            >
                                <Text className="text-white font-semibold text-base">
                                    Create Your First Playlist
                                </Text>
                            </TouchableOpacity>
                        )}
                    </Animated.View>
                ) : (
                    <View className="flex-row flex-wrap justify-between">
                        {filteredPlaylists.map((playlist, index) => (
                            <PlaylistCard
                                key={playlist._id}
                                playlist={playlist}
                                type={activeTab}
                                index={index}
                                onDelete={handlePlaylistDeleted}
                                onUnfollow={handlePlaylistUnfollowed}
                            />
                        ))}
                    </View>
                )}

                <View className="h-32" />
            </ScrollView>

            {/* Create Playlist Modal */}
            <CreatePlaylistModal
                visible={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSuccess={handlePlaylistCreated}
            />
        </SafeAreaView>
    );
}
