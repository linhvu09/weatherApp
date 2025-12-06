import { playlistService } from "@/services/playlist/playlist.service";
import { trackService } from "@/services/track/track.service";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Modal,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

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
    const [adding, setAdding] = useState<string | null>(null);

    useEffect(() => {
        if (visible && !searchQuery) {
            loadSuggestedTracks();
        }
    }, [visible]);

    const loadSuggestedTracks = async () => {
        try {
            setLoading(true);
            // Lấy 5 bài hát đề xuất phổ biến
            const suggestions = await trackService.searchTracks(
                "vietnam music",
                5,
            );
            setSuggestedTracks(suggestions);
        } catch (error) {
            console.error("Load suggestions error:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async (query: string) => {
        setSearchQuery(query);

        if (!query.trim()) {
            setSearchResults([]);
            return;
        }

        try {
            setLoading(true);
            const results = await trackService.searchTracks(query, 20);
            setSearchResults(results);
        } catch (error) {
            console.error("Search error:", error);
            Alert.alert("Lỗi", "Không thể tìm kiếm bài hát");
        } finally {
            setLoading(false);
        }
    };

    const handleAddSong = async (track: any) => {
        try {
            setAdding(track.id);

            const result = await playlistService.addSongToPlaylist(playlistId, [
                track.id,
            ]);

            if (result.addedCount > 0) {
                Alert.alert("Thành công", "Đã thêm bài hát vào playlist");
                onSuccess();
            } else if (result.skippedCount > 0) {
                Alert.alert("Thông báo", "Bài hát đã có trong playlist");
            }
        } catch (error: any) {
            Alert.alert("Lỗi", error.message || "Không thể thêm bài hát");
        } finally {
            setAdding(null);
        }
    };

    const handleClose = () => {
        setSearchQuery("");
        setSearchResults([]);
        onClose();
    };

    const renderTrackItem = ({ item }: { item: any }) => (
        <View
            style={{
                flexDirection: "row",
                alignItems: "center",
                padding: 12,
                backgroundColor: "#1a1a1a",
                marginBottom: 8,
                borderRadius: 8,
            }}
        >
            <Image
                source={{
                    uri:
                        item.album?.images?.[0]?.url ||
                        "https://picsum.photos/200/200",
                }}
                style={{ width: 50, height: 50, borderRadius: 4 }}
            />
            <View style={{ flex: 1, marginLeft: 12 }}>
                <Text
                    style={{
                        color: "white",
                        fontSize: 15,
                        fontWeight: "600",
                    }}
                    numberOfLines={1}
                >
                    {item.name}
                </Text>
                <Text
                    style={{
                        color: "#999",
                        fontSize: 13,
                        marginTop: 2,
                    }}
                    numberOfLines={1}
                >
                    {item.artists?.map((a: any) => a.name).join(", ")}
                </Text>
            </View>
            <TouchableOpacity
                onPress={() => handleAddSong(item)}
                disabled={adding === item.id}
                style={{
                    backgroundColor:
                        adding === item.id ? "#333" : "rgba(29, 185, 84, 0.2)",
                    padding: 8,
                    borderRadius: 20,
                }}
            >
                {adding === item.id ? (
                    <ActivityIndicator size="small" color="#1DB954" />
                ) : (
                    <Ionicons name="add" size={24} color="#1DB954" />
                )}
            </TouchableOpacity>
        </View>
    );

    const displayTracks = searchQuery ? searchResults : suggestedTracks;

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent
            onRequestClose={handleClose}
        >
            <View
                style={{
                    flex: 1,
                    backgroundColor: "rgba(0,0,0,0.95)",
                }}
            >
                {/* Header */}
                <View
                    style={{
                        flexDirection: "row",
                        alignItems: "center",
                        paddingHorizontal: 16,
                        paddingTop: 50,
                        paddingBottom: 16,
                        borderBottomWidth: 1,
                        borderBottomColor: "#222",
                    }}
                >
                    <TouchableOpacity onPress={handleClose}>
                        <Ionicons name="close" size={28} color="white" />
                    </TouchableOpacity>
                    <Text
                        style={{
                            color: "white",
                            fontSize: 18,
                            fontWeight: "700",
                            marginLeft: 16,
                        }}
                    >
                        Thêm bài hát
                    </Text>
                </View>

                {/* Search Bar */}
                <View
                    style={{
                        paddingHorizontal: 16,
                        paddingVertical: 12,
                    }}
                >
                    <View
                        style={{
                            flexDirection: "row",
                            alignItems: "center",
                            backgroundColor: "#222",
                            borderRadius: 8,
                            paddingHorizontal: 12,
                            paddingVertical: 8,
                        }}
                    >
                        <Ionicons
                            name="search"
                            size={20}
                            color="#999"
                            style={{ marginRight: 8 }}
                        />
                        <TextInput
                            value={searchQuery}
                            onChangeText={handleSearch}
                            placeholder="Tìm kiếm bài hát..."
                            placeholderTextColor="#666"
                            style={{
                                flex: 1,
                                color: "white",
                                fontSize: 15,
                            }}
                            autoFocus
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity
                                onPress={() => {
                                    setSearchQuery("");
                                    setSearchResults([]);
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

                {/* Content */}
                <View style={{ flex: 1, paddingHorizontal: 16 }}>
                    {!searchQuery && (
                        <Text
                            style={{
                                color: "#999",
                                fontSize: 14,
                                marginBottom: 12,
                                fontWeight: "600",
                            }}
                        >
                            Bài hát đề xuất
                        </Text>
                    )}

                    {loading ? (
                        <View
                            style={{
                                flex: 1,
                                justifyContent: "center",
                                alignItems: "center",
                            }}
                        >
                            <ActivityIndicator size="large" color="#1DB954" />
                            <Text style={{ color: "#999", marginTop: 12 }}>
                                {searchQuery
                                    ? "Đang tìm kiếm..."
                                    : "Đang tải đề xuất..."}
                            </Text>
                        </View>
                    ) : displayTracks.length === 0 ? (
                        <View
                            style={{
                                flex: 1,
                                justifyContent: "center",
                                alignItems: "center",
                            }}
                        >
                            <Ionicons
                                name="musical-notes-outline"
                                size={64}
                                color="#333"
                            />
                            <Text
                                style={{
                                    color: "#666",
                                    marginTop: 16,
                                    fontSize: 15,
                                }}
                            >
                                {searchQuery
                                    ? "Không tìm thấy bài hát"
                                    : "Không có đề xuất"}
                            </Text>
                        </View>
                    ) : (
                        <FlatList
                            data={displayTracks}
                            keyExtractor={(item) => item.id}
                            renderItem={renderTrackItem}
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={{ paddingBottom: 20 }}
                        />
                    )}
                </View>
            </View>
        </Modal>
    );
}
