import { playlistService } from "@/services/playlist/playlist.service";
import { trackService } from "@/services/track/track.service";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Animated,
    FlatList,
    Keyboard,
    Modal,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";
import { TrackItem } from "./TrackItem";

interface AddSongModalProps {
    visible: boolean;
    playlistId: string;
    onClose: () => void;
    onSuccess: () => void;
}

export function AddSongModal({
    visible,
    playlistId,
    onClose,
    onSuccess,
}: AddSongModalProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [suggestedTracks, setSuggestedTracks] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [adding, setAdding] = useState(false);
    const [selectedTracks, setSelectedTracks] = useState<Set<string>>(
        new Set(),
    );

    const slideAnim = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const debounceTimer = useRef<number | undefined>(undefined);

    useEffect(() => {
        if (visible) {
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.spring(slideAnim, {
                    toValue: 1,
                    tension: 65,
                    friction: 11,
                    useNativeDriver: true,
                }),
            ]).start();

            if (suggestedTracks.length === 0) {
                loadSuggestedTracks();
            }
        } else {
            slideAnim.setValue(0);
            fadeAnim.setValue(0);
        }
    }, [visible]);

    const loadSuggestedTracks = useCallback(async () => {
        setLoading(true);
        try {
            const suggestions = await trackService.searchTracks(
                "vietnam music",
                10,
            );
            setSuggestedTracks(suggestions);
        } catch (err) {
            console.error("Load suggestions error:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    const performSearch = useCallback(async (query: string) => {
        if (!query.trim()) {
            setSearchResults([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        try {
            const results = await trackService.searchTracks(query, 20);
            setSearchResults(results);
        } catch (err) {
            console.error("Search error:", err);
            Alert.alert("Lỗi", "Không thể tìm kiếm bài hát");
        } finally {
            setLoading(false);
        }
    }, []);

    const handleSearch = useCallback(
        (query: string) => {
            setSearchQuery(query);

            if (debounceTimer.current) clearTimeout(debounceTimer.current);

            if (!query.trim()) {
                setSearchResults([]);
                setLoading(false);
                return;
            }

            setLoading(true);

            debounceTimer.current = setTimeout(() => {
                performSearch(query);
            }, 500);
        },
        [performSearch],
    );

    const toggleSelectTrack = useCallback((trackId: string) => {
        setSelectedTracks((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(trackId)) newSet.delete(trackId);
            else newSet.add(trackId);
            return newSet;
        });
    }, []);

    const handleAddSelectedSongs = useCallback(async () => {
        if (selectedTracks.size === 0) {
            Alert.alert("Thông báo", "Vui lòng chọn ít nhất 1 bài hát");
            return;
        }

        Keyboard.dismiss();

        try {
            setAdding(true);

            const displayTracks = searchQuery ? searchResults : suggestedTracks;
            const tracksToAdd = displayTracks.filter((track) =>
                selectedTracks.has(track.id),
            );

            const songs = tracksToAdd.map((track) => ({
                songId: track.id,
                name: track.name,
                artists: track.artists?.map((a: any) => a.name) || [],
                preview_url: track.preview_url || "",
                image_url: track.album?.images?.[0]?.url || "",
            }));

            const result = await playlistService.addSongToPlaylist(
                playlistId,
                songs,
            );

            if (result.addedCount > 0) {
                Alert.alert(
                    "Thành công",
                    `Đã thêm ${result.addedCount} bài hát vào playlist${
                        result.skippedCount > 0
                            ? `\n(${result.skippedCount} bài đã có sẵn)`
                            : ""
                    }`,
                );
                setSelectedTracks(new Set());
                onSuccess();
            } else if (result.skippedCount > 0) {
                Alert.alert("Thông báo", "Tất cả bài hát đã có trong playlist");
            }
        } catch (error: any) {
            Alert.alert("Lỗi", error.message || "Không thể thêm bài hát");
        } finally {
            setAdding(false);
        }
    }, [
        playlistId,
        searchQuery,
        searchResults,
        suggestedTracks,
        selectedTracks,
        onSuccess,
    ]);

    const handleClose = useCallback(() => {
        Keyboard.dismiss();

        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 150,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 150,
                useNativeDriver: true,
            }),
        ]).start(() => {
            setSearchQuery("");
            setSearchResults([]);
            setSelectedTracks(new Set());
            onClose();
        });
    }, [onClose, fadeAnim, slideAnim]);

    const clearSearch = useCallback(() => {
        setSearchQuery("");
        setSearchResults([]);
        Keyboard.dismiss();
    }, []);

    const displayTracks = useMemo(
        () => (searchQuery ? searchResults : suggestedTracks),
        [searchQuery, searchResults, suggestedTracks],
    );

    const renderTrackItem = useCallback(
        ({ item }: { item: any }) => (
            <TrackItem
                item={item}
                isSelected={selectedTracks.has(item.id)}
                onToggle={toggleSelectTrack}
            />
        ),
        [selectedTracks, toggleSelectTrack],
    );

    const keyExtractor = useCallback((item: any) => item.id, []);

    const EmptyState = useMemo(
        () => (
            <View className="flex-1 justify-center items-center">
                <Ionicons name="musical-notes-outline" size={64} color="#333" />
                <Text className="text-[#666] mt-4 text-[15px]">
                    {searchQuery
                        ? "Không tìm thấy bài hát"
                        : "Không có đề xuất"}
                </Text>
            </View>
        ),
        [searchQuery],
    );

    const LoadingState = useMemo(
        () => (
            <View className="flex-1 justify-center items-center">
                <ActivityIndicator size="large" color="#1DB954" />
                <Text className="text-[#999] mt-3">
                    {searchQuery ? "Đang tìm kiếm..." : "Đang tải đề xuất..."}
                </Text>
            </View>
        ),
        [searchQuery],
    );

    const translateY = slideAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [600, 0],
    });

    return (
        <Modal
            visible={visible}
            animationType="none"
            transparent
            onRequestClose={handleClose}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <Animated.View
                    style={{ opacity: fadeAnim }}
                    className="flex-1 bg-[rgba(0,0,0,0.95)]"
                >
                    <Animated.View
                        style={{ transform: [{ translateY }] }}
                        className="flex-1"
                    >
                        {/* HEADER */}
                        <View className="px-6 py-4 pt-[50px] border-b border-[#222]">
                            <View className="flex-row items-center justify-between mb-4">
                                <TouchableOpacity
                                    onPress={handleClose}
                                    activeOpacity={0.7}
                                    className="w-10 h-10 items-center justify-center rounded-full bg-neutral-900"
                                >
                                    <Ionicons
                                        name="close"
                                        size={24}
                                        color="#fff"
                                    />
                                </TouchableOpacity>

                                <Text className="text-white text-xl font-bold">
                                    Thêm bài hát
                                </Text>

                                {selectedTracks.size > 0 ? (
                                    <Text className="text-[#1DB954] text-sm font-semibold">
                                        {selectedTracks.size} đã chọn
                                    </Text>
                                ) : (
                                    <View className="w-10" />
                                )}
                            </View>

                            {/* SEARCH BAR */}
                            <View className="flex-row items-center bg-neutral-900 rounded-full px-4 py-3">
                                <Ionicons
                                    name="search"
                                    size={20}
                                    color="#666"
                                />

                                <TextInput
                                    value={searchQuery}
                                    onChangeText={handleSearch}
                                    placeholder="Tìm kiếm bài hát..."
                                    placeholderTextColor="#666"
                                    className="flex-1 ml-3 text-white text-base"
                                    autoFocus
                                    returnKeyType="search"
                                    onSubmitEditing={Keyboard.dismiss}
                                />

                                {searchQuery.length > 0 && (
                                    <TouchableOpacity
                                        onPress={clearSearch}
                                        activeOpacity={0.7}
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

                        {/* CONTENT */}
                        <View className="flex-1 px-4 pt-4">
                            {!searchQuery && (
                                <Text className="text-[#999] text-[14px] mb-3 font-semibold">
                                    Bài hát đề xuất
                                </Text>
                            )}

                            {loading ? (
                                LoadingState
                            ) : displayTracks.length === 0 ? (
                                EmptyState
                            ) : (
                                <FlatList
                                    data={displayTracks}
                                    keyExtractor={keyExtractor}
                                    renderItem={renderTrackItem}
                                    showsVerticalScrollIndicator={false}
                                    contentContainerStyle={{
                                        paddingBottom: 100,
                                    }}
                                    onScrollBeginDrag={Keyboard.dismiss}
                                    removeClippedSubviews={true}
                                    maxToRenderPerBatch={10}
                                    windowSize={10}
                                    initialNumToRender={10}
                                    getItemLayout={(data, index) => ({
                                        length: 74,
                                        offset: 74 * index,
                                        index,
                                    })}
                                />
                            )}
                        </View>

                        {/* ADD BUTTON */}
                        {selectedTracks.size > 0 && (
                            <Animated.View
                                style={{ opacity: fadeAnim }}
                                className="absolute bottom-0 left-0 right-0 p-4 bg-[#121212] border-t border-[#222]"
                            >
                                <TouchableOpacity
                                    onPress={handleAddSelectedSongs}
                                    disabled={adding}
                                    activeOpacity={0.8}
                                    className={`rounded-full py-[14px] items-center ${
                                        adding ? "opacity-60" : "opacity-100"
                                    }`}
                                    style={{ backgroundColor: "#1DB954" }}
                                >
                                    {adding ? (
                                        <ActivityIndicator
                                            size="small"
                                            color="white"
                                        />
                                    ) : (
                                        <Text className="text-white text-[16px] font-bold">
                                            Thêm {selectedTracks.size} bài hát
                                        </Text>
                                    )}
                                </TouchableOpacity>
                            </Animated.View>
                        )}
                    </Animated.View>
                </Animated.View>
            </TouchableWithoutFeedback>
        </Modal>
    );
}
