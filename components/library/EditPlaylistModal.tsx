import { useSearch } from "@/hooks/useSearch";
import { playlistService } from "@/services/playlist/playlist.service";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Keyboard,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import Animated, {
    Easing,
    FadeIn,
    FadeOut,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from "react-native-reanimated";

interface EditPlaylistModalProps {
    visible: boolean;
    playlistId: string;
    playlistName: string;
    onClose: () => void;
    onSuccess: () => void;
}

export function EditPlaylistModal({
    visible,
    playlistId,
    playlistName,
    onClose,
    onSuccess,
}: EditPlaylistModalProps) {
    const [name, setName] = useState(playlistName);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<"info" | "songs">("info");

    // Use search hook
    const { result, loading: searching, onSearch } = useSearch();
    const [searchQuery, setSearchQuery] = useState("");
    const [addingSongId, setAddingSongId] = useState<string | null>(null);

    const scale = useSharedValue(0.9);
    const opacity = useSharedValue(0);

    useEffect(() => {
        if (visible) {
            setName(playlistName);
            scale.value = withSpring(1, { damping: 20, stiffness: 300 });
            opacity.value = withTiming(1, {
                duration: 250,
                easing: Easing.out(Easing.ease),
            });
        } else {
            scale.value = withTiming(0.9, { duration: 200 });
            opacity.value = withTiming(0, { duration: 200 });
            setSearchQuery("");
            setActiveTab("info");
        }
    }, [visible]);

    const handleUpdateName = async () => {
        if (!name.trim()) {
            Alert.alert("Lỗi", "Hãy nhập tên playlist");
            return;
        }

        try {
            setLoading(true);
            Keyboard.dismiss();

            await playlistService.updatePlaylist(playlistId, {
                name: name.trim(),
            });

            Alert.alert("Thành công", "Đã cập nhật playlist!");
            onSuccess();
            onClose();
        } catch (error) {
            Alert.alert("Lỗi", "Cập nhật playlist thất bại");
        } finally {
            setLoading(false);
        }
    };

    const handleSearchSongs = (query: string) => {
        setSearchQuery(query);
        if (query.trim()) {
            onSearch(query);
        }
    };

    const handleAddSong = async (track: any) => {
        try {
            setAddingSongId(track.id);
            await playlistService.addSongToPlaylist(playlistId, track.id);
            Alert.alert("Thành công", "Đã thêm bài hát vào playlist!");
            onSuccess();
        } catch (error: any) {
            Alert.alert("Lỗi", error.message || "Không thể thêm bài hát");
        } finally {
            setAddingSongId(null);
        }
    };

    const handleClose = () => {
        if (!loading) {
            Keyboard.dismiss();
            setSearchQuery("");
            setActiveTab("info");
            onClose();
        }
    };

    const modalAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: opacity.value,
    }));

    // Get tracks from search result
    const tracks = result?.tracks?.items || [];

    const renderSongItem = ({ item }: { item: any }) => (
        <View className="flex-row items-center px-4 py-3 border-b border-white/5">
            <Image
                source={{
                    uri:
                        item.album?.images?.[0]?.url ||
                        "https://picsum.photos/200",
                }}
                className="w-12 h-12 rounded-lg mr-3"
            />
            <View className="flex-1">
                <Text
                    className="text-white font-semibold text-sm"
                    numberOfLines={1}
                >
                    {item.name}
                </Text>
                <Text className="text-gray-400 text-xs" numberOfLines={1}>
                    {item.artists?.map((a: any) => a.name).join(", ") ||
                        "Unknown Artist"}
                </Text>
            </View>
            <TouchableOpacity
                onPress={() => handleAddSong(item)}
                disabled={addingSongId === item.id}
                className="bg-green-500 rounded-full px-4 py-2"
            >
                {addingSongId === item.id ? (
                    <ActivityIndicator size="small" color="#fff" />
                ) : (
                    <Text className="text-black font-semibold text-xs">
                        Thêm
                    </Text>
                )}
            </TouchableOpacity>
        </View>
    );

    if (!visible) return null;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={handleClose}
            statusBarTranslucent
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                className="flex-1"
            >
                <Animated.View
                    entering={FadeIn.duration(250)}
                    exiting={FadeOut.duration(200)}
                    className="flex-1 bg-black/80 justify-center items-center px-6"
                >
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={handleClose}
                        className="absolute inset-0"
                    />

                    <Animated.View
                        style={modalAnimatedStyle}
                        className="w-full max-w-md rounded-2xl overflow-hidden max-h-[85%]"
                    >
                        <View className="bg-[#202020] border border-white/10 rounded-2xl flex-1">
                            {/* HEADER */}
                            <View className="px-6 pt-5 pb-4 border-b border-white/10">
                                <View className="flex-row items-center justify-between mb-4">
                                    <Text className="text-white text-xl font-bold">
                                        Chỉnh sửa Playlist
                                    </Text>
                                    <TouchableOpacity
                                        onPress={handleClose}
                                        disabled={loading}
                                        className="w-8 h-8 items-center justify-center"
                                    >
                                        <Ionicons
                                            name="close"
                                            size={24}
                                            color="#aaa"
                                        />
                                    </TouchableOpacity>
                                </View>

                                {/* TABS */}
                                <View className="flex-row gap-4">
                                    <TouchableOpacity
                                        onPress={() => setActiveTab("info")}
                                        className="pb-2"
                                    >
                                        <Text
                                            className={`font-semibold ${
                                                activeTab === "info"
                                                    ? "text-green-500"
                                                    : "text-gray-400"
                                            }`}
                                        >
                                            Thông tin
                                        </Text>
                                        {activeTab === "info" && (
                                            <Animated.View
                                                entering={FadeIn.duration(200)}
                                                className="h-0.5 bg-green-500 mt-1 rounded-full"
                                            />
                                        )}
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        onPress={() => setActiveTab("songs")}
                                        className="pb-2"
                                    >
                                        <Text
                                            className={`font-semibold ${
                                                activeTab === "songs"
                                                    ? "text-green-500"
                                                    : "text-gray-400"
                                            }`}
                                        >
                                            Thêm bài hát
                                        </Text>
                                        {activeTab === "songs" && (
                                            <Animated.View
                                                entering={FadeIn.duration(200)}
                                                className="h-0.5 bg-green-500 mt-1 rounded-full"
                                            />
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {activeTab === "info" ? (
                                <ScrollView
                                    showsVerticalScrollIndicator={false}
                                    keyboardShouldPersistTaps="handled"
                                >
                                    <View className="px-6 py-5">
                                        <View className="mb-5">
                                            <Text className="text-gray-400 text-xs mb-2">
                                                Tên playlist
                                            </Text>
                                            <TextInput
                                                value={name}
                                                onChangeText={setName}
                                                placeholder="Tên playlist"
                                                placeholderTextColor="#666"
                                                className="bg-[#111] text-white rounded-xl px-4 py-3.5 text-base border border-white/10"
                                                editable={!loading}
                                            />
                                        </View>
                                    </View>
                                </ScrollView>
                            ) : (
                                <View className="flex-1">
                                    <View className="px-6 py-4 border-b border-white/10">
                                        <View className="flex-row items-center bg-[#111] rounded-full px-4 py-3">
                                            <Ionicons
                                                name="search"
                                                size={20}
                                                color="#666"
                                            />
                                            <TextInput
                                                placeholder="Tìm kiếm bài hát..."
                                                placeholderTextColor="#666"
                                                className="flex-1 ml-3 text-white text-base"
                                                value={searchQuery}
                                                onChangeText={handleSearchSongs}
                                            />
                                            {searchQuery.length > 0 && (
                                                <TouchableOpacity
                                                    onPress={() => {
                                                        setSearchQuery("");
                                                    }}
                                                >
                                                    <Ionicons
                                                        name="close-circle"
                                                        size={20}
                                                        color="#666"
                                                    />
                                                </TouchableOpacity>
                                            )}
                                        </View>
                                    </View>

                                    {searching ? (
                                        <View className="flex-1 items-center justify-center py-10">
                                            <ActivityIndicator
                                                size="large"
                                                color="#1DB954"
                                            />
                                            <Text className="text-gray-400 mt-4">
                                                Đang tìm kiếm...
                                            </Text>
                                        </View>
                                    ) : tracks.length > 0 ? (
                                        <FlatList
                                            data={tracks}
                                            renderItem={renderSongItem}
                                            keyExtractor={(item) => item.id}
                                            showsVerticalScrollIndicator={false}
                                        />
                                    ) : searchQuery ? (
                                        <View className="flex-1 items-center justify-center py-10">
                                            <Ionicons
                                                name="search-outline"
                                                size={64}
                                                color="#666"
                                            />
                                            <Text className="text-gray-400 mt-4">
                                                Không tìm thấy bài hát
                                            </Text>
                                        </View>
                                    ) : (
                                        <View className="flex-1 items-center justify-center py-10">
                                            <Ionicons
                                                name="musical-notes-outline"
                                                size={64}
                                                color="#666"
                                            />
                                            <Text className="text-gray-400 mt-4">
                                                Tìm kiếm để thêm bài hát
                                            </Text>
                                        </View>
                                    )}
                                </View>
                            )}

                            {/* FOOTER */}
                            {activeTab === "info" && (
                                <View className="px-6 py-4 border-t border-white/10">
                                    <TouchableOpacity
                                        className={`py-4 rounded-xl ${
                                            loading || !name.trim()
                                                ? "bg-gray-700"
                                                : "bg-green-600"
                                        }`}
                                        onPress={handleUpdateName}
                                        disabled={loading || !name.trim()}
                                    >
                                        {loading ? (
                                            <ActivityIndicator color="#fff" />
                                        ) : (
                                            <Text className="text-white text-center font-bold text-base">
                                                Cập nhật
                                            </Text>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>
                    </Animated.View>
                </Animated.View>
            </KeyboardAvoidingView>
        </Modal>
    );
}
