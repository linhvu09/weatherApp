import { playlistService } from "@/services/playlist/playlist.service";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    Image,
    Keyboard,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated";

interface PlaylistFormModalProps {
    visible: boolean;
    mode: "create" | "edit";
    playlistId?: string;
    playlistName?: string;
    playlistImage?: string;
    onClose: () => void;
    onSuccess: () => void;
    onDelete?: () => void;
}

export function PlaylistFormModal({
    visible,
    mode,
    playlistId,
    playlistName = "",
    playlistImage,
    onClose,
    onSuccess,
    onDelete,
}: PlaylistFormModalProps) {
    const [name, setName] = useState(playlistName);
    const [description, setDescription] = useState("");
    const [isPublic, setIsPublic] = useState(true);
    const [loading, setLoading] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        if (visible) {
            setName(playlistName);
            setDescription("");
            setIsPublic(true);
        }
    }, [visible, playlistName]);

    const handleSubmit = async () => {
        if (!name.trim()) {
            Alert.alert("Lỗi", "Hãy nhập tên playlist");
            return;
        }

        try {
            setLoading(true);
            Keyboard.dismiss();

            if (mode === "create") {
                await playlistService.createPlaylist({
                    name: name.trim(),
                    description: description.trim(),
                    isPublic,
                });
                Alert.alert("Thành công", "Đã tạo playlist!");
            } else {
                if (!playlistId) {
                    Alert.alert("Lỗi", "Không tìm thấy playlist ID");
                    return;
                }
                await playlistService.updatePlaylist(playlistId, {
                    name: name.trim(),
                    description: description.trim(),
                    isPublic,
                });
                Alert.alert("Thành công", "Đã cập nhật playlist!");
            }

            handleClose();
            onSuccess();
        } catch (error: any) {
            Alert.alert(
                "Lỗi",
                error.message ||
                    `${mode === "create" ? "Tạo" : "Cập nhật"} playlist thất bại`,
            );
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (!loading && !deleting) {
            Keyboard.dismiss();
            setName("");
            setDescription("");
            setIsPublic(true);
            onClose();
        }
    };

    const handleDeletePlaylist = () => {
        Alert.alert(
            "Xóa playlist",
            `Bạn có chắc muốn xóa "${name}"? Hành động này không thể hoàn tác.`,
            [
                { text: "Hủy", style: "cancel" },
                {
                    text: "Xóa",
                    style: "destructive",
                    onPress: async () => {
                        if (!playlistId) {
                            Alert.alert("Lỗi", "Không tìm thấy playlist ID");
                            return;
                        }

                        try {
                            setDeleting(true);
                            await playlistService.deletePlaylist(playlistId);
                            handleClose();
                            Alert.alert("Thành công", "Playlist đã được xóa", [
                                { text: "OK", onPress: () => router.back() },
                            ]);
                            if (onDelete) onDelete();
                        } catch (error: any) {
                            Alert.alert(
                                "Lỗi",
                                error.message || "Không thể xóa playlist",
                            );
                        } finally {
                            setDeleting(false);
                        }
                    },
                },
            ],
        );
    };

    if (!visible) return null;

    const title = "Tên và thông tin chi tiết";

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
                style={{ flex: 1 }}
            >
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={handleClose}
                    style={{
                        flex: 1,
                        backgroundColor: "rgba(0,0,0,0.7)",
                        justifyContent: "flex-end",
                    }}
                >
                    <Animated.View
                        entering={FadeInDown.duration(300).springify()}
                        exiting={FadeOutDown.duration(250)}
                    >
                        <TouchableOpacity activeOpacity={1}>
                            <View
                                style={{
                                    backgroundColor: "#282828",
                                    borderTopLeftRadius: 16,
                                    borderTopRightRadius: 16,
                                    paddingTop: 8,
                                    paddingBottom:
                                        Platform.OS === "ios" ? 34 : 20,
                                }}
                            >
                                {/* Handle Bar */}
                                <View
                                    style={{
                                        width: 40,
                                        height: 4,
                                        backgroundColor: "#666",
                                        borderRadius: 2,
                                        alignSelf: "center",
                                        marginBottom: 16,
                                    }}
                                />

                                {/* Header */}
                                <View
                                    style={{
                                        flexDirection: "row",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        paddingHorizontal: 20,
                                        marginBottom: 20,
                                    }}
                                >
                                    <TouchableOpacity onPress={handleClose}>
                                        <Text
                                            style={{
                                                color: "#b3b3b3",
                                                fontSize: 16,
                                            }}
                                        >
                                            Hủy
                                        </Text>
                                    </TouchableOpacity>

                                    <Text
                                        style={{
                                            color: "white",
                                            fontSize: 16,
                                            fontWeight: "600",
                                        }}
                                    >
                                        {title}
                                    </Text>

                                    <TouchableOpacity
                                        onPress={handleSubmit}
                                        disabled={loading || !name.trim()}
                                    >
                                        <Text
                                            style={{
                                                color:
                                                    loading || !name.trim()
                                                        ? "#535353"
                                                        : "#1DB954",
                                                fontSize: 16,
                                                fontWeight: "600",
                                            }}
                                        >
                                            Lưu
                                        </Text>
                                    </TouchableOpacity>
                                </View>

                                {/* Content */}
                                <View
                                    style={{
                                        paddingHorizontal: 20,
                                    }}
                                >
                                    {/* Image + Name */}
                                    <View
                                        style={{
                                            flexDirection: "row",
                                            marginBottom: 20,
                                        }}
                                    >
                                        {/* Playlist Image */}
                                        <View style={{ marginRight: 16 }}>
                                            <Image
                                                source={{
                                                    uri:
                                                        playlistImage ||
                                                        "https://picsum.photos/200/200",
                                                }}
                                                style={{
                                                    width: 100,
                                                    height: 100,
                                                    borderRadius: 4,
                                                    backgroundColor: "#404040",
                                                }}
                                            />
                                            {mode === "edit" && (
                                                <TouchableOpacity
                                                    style={{
                                                        position: "absolute",
                                                        bottom: 8,
                                                        right: 8,
                                                        backgroundColor:
                                                            "rgba(0,0,0,0.7)",
                                                        width: 32,
                                                        height: 32,
                                                        borderRadius: 16,
                                                        justifyContent:
                                                            "center",
                                                        alignItems: "center",
                                                    }}
                                                >
                                                    <Ionicons
                                                        name="pencil"
                                                        size={16}
                                                        color="white"
                                                    />
                                                </TouchableOpacity>
                                            )}
                                        </View>

                                        {/* Name Input */}
                                        <View style={{ flex: 1 }}>
                                            <TextInput
                                                value={name}
                                                onChangeText={setName}
                                                placeholder="Tên"
                                                placeholderTextColor="#666"
                                                style={{
                                                    color: "white",
                                                    fontSize: 22,
                                                    fontWeight: "700",
                                                    backgroundColor: "#404040",
                                                    borderRadius: 4,
                                                    paddingHorizontal: 12,
                                                    paddingVertical: 10,
                                                    height: 100,
                                                    textAlignVertical: "top",
                                                }}
                                                editable={!loading}
                                                multiline
                                                maxLength={100}
                                            />
                                        </View>
                                    </View>

                                    {/* Description Input */}
                                    <View style={{ marginBottom: 20 }}>
                                        <TextInput
                                            value={description}
                                            onChangeText={setDescription}
                                            placeholder="Thêm phần mô tả"
                                            placeholderTextColor="#666"
                                            style={{
                                                color: "white",
                                                fontSize: 15,
                                                backgroundColor: "#404040",
                                                borderRadius: 4,
                                                paddingHorizontal: 12,
                                                paddingVertical: 12,
                                                minHeight: 60,
                                                textAlignVertical: "top",
                                            }}
                                            editable={!loading}
                                            multiline
                                            maxLength={300}
                                        />
                                    </View>

                                    {/* Privacy Toggle */}
                                    <TouchableOpacity
                                        onPress={() => setIsPublic(!isPublic)}
                                        disabled={loading}
                                        style={{
                                            flexDirection: "row",
                                            alignItems: "center",
                                            paddingVertical: 16,
                                            borderBottomWidth: 1,
                                            borderBottomColor: "#404040",
                                        }}
                                    >
                                        <Ionicons
                                            name={
                                                isPublic
                                                    ? "lock-open-outline"
                                                    : "lock-closed-outline"
                                            }
                                            size={24}
                                            color="#b3b3b3"
                                            style={{ marginRight: 12 }}
                                        />
                                        <Text
                                            style={{
                                                flex: 1,
                                                color: "white",
                                                fontSize: 16,
                                            }}
                                        >
                                            {isPublic
                                                ? "Đặt thành công khai"
                                                : "Đặt thành riêng tư"}
                                        </Text>
                                        <View
                                            style={{
                                                width: 51,
                                                height: 31,
                                                borderRadius: 16,
                                                backgroundColor: isPublic
                                                    ? "#1DB954"
                                                    : "#535353",
                                                justifyContent: "center",
                                                paddingHorizontal: 2,
                                            }}
                                        >
                                            <View
                                                style={{
                                                    width: 27,
                                                    height: 27,
                                                    borderRadius: 14,
                                                    backgroundColor: "white",
                                                    alignSelf: isPublic
                                                        ? "flex-end"
                                                        : "flex-start",
                                                }}
                                            />
                                        </View>
                                    </TouchableOpacity>

                                    {/* Delete Button (Only in Edit Mode) */}
                                    {mode === "edit" && (
                                        <TouchableOpacity
                                            onPress={handleDeletePlaylist}
                                            disabled={loading || deleting}
                                            style={{
                                                flexDirection: "row",
                                                alignItems: "center",
                                                paddingVertical: 16,
                                            }}
                                        >
                                            <Ionicons
                                                name="trash-outline"
                                                size={24}
                                                color={
                                                    deleting
                                                        ? "#666"
                                                        : "#b3b3b3"
                                                }
                                                style={{ marginRight: 12 }}
                                            />
                                            <Text
                                                style={{
                                                    color: deleting
                                                        ? "#666"
                                                        : "white",
                                                    fontSize: 16,
                                                }}
                                            >
                                                {deleting
                                                    ? "Đang xóa..."
                                                    : "Xóa danh sách phát"}
                                            </Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            </View>
                        </TouchableOpacity>
                    </Animated.View>
                </TouchableOpacity>
            </KeyboardAvoidingView>
        </Modal>
    );
}
