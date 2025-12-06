import { IconSymbol } from "@/components/ui/icon-symbol";
import { playlistService } from "@/services/playlist/playlist.service";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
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

export function CreatePlaylistModal({ visible, onClose, onSuccess }) {
    const [name, setName] = useState("");
    const [isPublic, setIsPublic] = useState(true);
    const [loading, setLoading] = useState(false);

    const scale = useSharedValue(0.9);
    const opacity = useSharedValue(0);

    useEffect(() => {
        if (visible) {
            scale.value = withSpring(1, { damping: 20, stiffness: 300 });
            opacity.value = withTiming(1, {
                duration: 250,
                easing: Easing.out(Easing.ease),
            });
        } else {
            scale.value = withTiming(0.9, { duration: 200 });
            opacity.value = withTiming(0, { duration: 200 });
        }
    }, [visible]);

    const handleCreate = async () => {
        if (!name.trim()) {
            Alert.alert("Lỗi", "Hãy nhập tên playlist");
            return;
        }

        try {
            setLoading(true);
            Keyboard.dismiss();

            await playlistService.createPlaylist({
                name: name.trim(),
                isPublic,
            });

            setName("");
            setIsPublic(true);

            onSuccess();
            onClose();
            Alert.alert("Thành công", "Đã tạo playlist!");
        } catch (error) {
            Alert.alert("Lỗi", "Tạo playlist thất bại");
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (!loading) {
            Keyboard.dismiss();
            setName("");
            setIsPublic(true);
            onClose();
        }
    };

    const modalAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: opacity.value,
    }));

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
                        className="w-full max-w-md rounded-2xl overflow-hidden"
                    >
                        <View className="bg-[#202020] border border-white/10 rounded-2xl">
                            {/* HEADER */}
                            <View className="px-6 pt-5 pb-4 border-b border-white/10">
                                <View className="flex-row items-center justify-between">
                                    <Text className="text-white text-xl font-bold">
                                        Tạo playlist
                                    </Text>
                                    <TouchableOpacity
                                        onPress={handleClose}
                                        disabled={loading}
                                        className="w-8 h-8 items-center justify-center"
                                    >
                                        <IconSymbol
                                            name="xmark"
                                            size={20}
                                            color="#aaa"
                                        />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {/* BODY */}
                            <ScrollView
                                showsVerticalScrollIndicator={false}
                                keyboardShouldPersistTaps="handled"
                            >
                                <View className="px-6 py-5">
                                    {/* TÊN PLAYLIST */}
                                    <View className="mb-5">
                                        <Text className="text-gray-400 text-xs mb-2">
                                            Tên playlist
                                        </Text>
                                        <TextInput
                                            value={name}
                                            onChangeText={setName}
                                            placeholder="Playlist của tôi"
                                            placeholderTextColor="#666"
                                            className="bg-[#111] text-white rounded-xl px-4 py-3.5 text-base border border-white/10"
                                            editable={!loading}
                                        />
                                    </View>

                                    {/* PRIVACY */}
                                    <View className="mb-5">
                                        <Text className="text-gray-400 text-xs mb-3">
                                            Quyền riêng tư
                                        </Text>

                                        {/* PUBLIC */}
                                        <TouchableOpacity
                                            className={`flex-row items-center justify-between rounded-xl px-4 py-4 mb-2 border ${
                                                isPublic
                                                    ? "bg-green-600/15 border-green-500"
                                                    : "bg-[#111] border-white/10"
                                            }`}
                                            onPress={() =>
                                                !loading && setIsPublic(true)
                                            }
                                        >
                                            <Text className="text-white font-medium text-base">
                                                Công khai
                                            </Text>

                                            <View
                                                className={`w-5 h-5 rounded-full border-2 items-center justify-center ${
                                                    isPublic
                                                        ? "border-green-500 bg-green-500"
                                                        : "border-gray-600"
                                                }`}
                                            >
                                                {isPublic && (
                                                    <View className="w-2 h-2 rounded-full bg-white" />
                                                )}
                                            </View>
                                        </TouchableOpacity>

                                        {/* PRIVATE */}
                                        <TouchableOpacity
                                            className={`flex-row items-center justify-between rounded-xl px-4 py-4 border ${
                                                !isPublic
                                                    ? "bg-green-600/15 border-green-500"
                                                    : "bg-[#111] border-white/10"
                                            }`}
                                            onPress={() =>
                                                !loading && setIsPublic(false)
                                            }
                                        >
                                            <Text className="text-white font-medium text-base">
                                                Riêng tư
                                            </Text>

                                            <View
                                                className={`w-5 h-5 rounded-full border-2 items-center justify-center ${
                                                    !isPublic
                                                        ? "border-green-500 bg-green-500"
                                                        : "border-gray-600"
                                                }`}
                                            >
                                                {!isPublic && (
                                                    <View className="w-2 h-2 rounded-full bg-white" />
                                                )}
                                            </View>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </ScrollView>

                            {/* FOOTER */}
                            <View className="px-6 py-4 border-t border-white/10">
                                <TouchableOpacity
                                    className={`py-4 rounded-xl ${
                                        loading || !name.trim()
                                            ? "bg-gray-700"
                                            : "bg-green-600"
                                    }`}
                                    onPress={handleCreate}
                                    disabled={loading || !name.trim()}
                                >
                                    {loading ? (
                                        <ActivityIndicator color="#fff" />
                                    ) : (
                                        <Text className="text-white text-center font-bold text-base">
                                            Tạo playlist
                                        </Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        </View>
                    </Animated.View>
                </Animated.View>
            </KeyboardAvoidingView>
        </Modal>
    );
}
