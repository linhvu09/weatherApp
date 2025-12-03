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

interface CreatePlaylistModalProps {
    visible: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export function CreatePlaylistModal({
    visible,
    onClose,
    onSuccess,
}: CreatePlaylistModalProps) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [isPublic, setIsPublic] = useState(true);
    const [loading, setLoading] = useState(false);

    const scale = useSharedValue(0.9);
    const opacity = useSharedValue(0);
    const togglePosition = useSharedValue(isPublic ? 1 : 0);

    useEffect(() => {
        if (visible) {
            scale.value = withSpring(1, {
                damping: 20,
                stiffness: 300,
            });
            opacity.value = withTiming(1, {
                duration: 250,
                easing: Easing.out(Easing.ease),
            });
        } else {
            scale.value = withTiming(0.9, { duration: 200 });
            opacity.value = withTiming(0, { duration: 200 });
        }
    }, [visible]);

    useEffect(() => {
        togglePosition.value = withSpring(isPublic ? 1 : 0, {
            damping: 15,
            stiffness: 150,
        });
    }, [isPublic]);

    const handleCreate = async () => {
        if (!name.trim()) {
            Alert.alert("Error", "Please enter a playlist name");
            return;
        }

        try {
            setLoading(true);
            Keyboard.dismiss();

            await playlistService.createPlaylist({
                name: name.trim(),
                description: description.trim(),
                isPublic,
            });

            setName("");
            setDescription("");
            setIsPublic(true);

            onSuccess();
            onClose();

            Alert.alert("Success", "Playlist created successfully!");
        } catch (error) {
            console.error("Error creating playlist:", error);
            Alert.alert(
                "Error",
                "Failed to create playlist. Please try again.",
            );
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (!loading) {
            Keyboard.dismiss();
            setName("");
            setDescription("");
            setIsPublic(true);
            onClose();
        }
    };

    const modalAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: opacity.value,
    }));

    const toggleAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: togglePosition.value * 24 }],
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
                {/* Backdrop with fade */}
                <Animated.View
                    entering={FadeIn.duration(250)}
                    exiting={FadeOut.duration(200)}
                    className="flex-1 bg-black/85 justify-center items-center px-6"
                >
                    {/* Tap to close backdrop */}
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={handleClose}
                        className="absolute inset-0"
                    />

                    {/* Modal Content with scale animation */}
                    <Animated.View
                        style={modalAnimatedStyle}
                        className="bg-[#1a1a1a] rounded-2xl overflow-hidden w-full max-w-md"
                    >
                        {/* Header */}
                        <View className="px-6 pt-5 pb-4 border-b border-neutral-800">
                            <View className="flex-row items-center justify-between">
                                <Text className="text-white text-xl font-bold">
                                    Create Playlist
                                </Text>
                                <TouchableOpacity
                                    onPress={handleClose}
                                    disabled={loading}
                                    hitSlop={{
                                        top: 10,
                                        bottom: 10,
                                        left: 10,
                                        right: 10,
                                    }}
                                    className="w-8 h-8 items-center justify-center"
                                >
                                    <IconSymbol
                                        name="xmark"
                                        size={20}
                                        color="#888"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* ScrollView Content */}
                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                            bounces={false}
                        >
                            <View className="px-6 py-5">
                                {/* Name Input */}
                                <View className="mb-5">
                                    <Text className="text-gray-400 text-xs uppercase tracking-wide mb-2 font-semibold">
                                        Playlist Name
                                    </Text>
                                    <TextInput
                                        value={name}
                                        onChangeText={setName}
                                        placeholder="My Awesome Playlist"
                                        placeholderTextColor="#555"
                                        className="bg-neutral-900 text-white rounded-lg px-4 py-3.5 text-base border border-neutral-800"
                                        editable={!loading}
                                        maxLength={100}
                                        returnKeyType="next"
                                        blurOnSubmit={false}
                                    />
                                </View>

                                {/* Description Input */}
                                <View className="mb-5">
                                    <Text className="text-gray-400 text-xs uppercase tracking-wide mb-2 font-semibold">
                                        Description (Optional)
                                    </Text>
                                    <TextInput
                                        value={description}
                                        onChangeText={setDescription}
                                        placeholder="Describe your playlist..."
                                        placeholderTextColor="#555"
                                        multiline
                                        numberOfLines={3}
                                        textAlignVertical="top"
                                        className="bg-neutral-900 text-white rounded-lg px-4 py-3.5 text-base border border-neutral-800"
                                        style={{ minHeight: 80 }}
                                        editable={!loading}
                                        maxLength={300}
                                        returnKeyType="done"
                                    />
                                </View>

                                {/* Privacy Options */}
                                <View className="mb-5">
                                    <Text className="text-gray-400 text-xs uppercase tracking-wide mb-3 font-semibold">
                                        Privacy
                                    </Text>

                                    {/* Public Option */}
                                    <TouchableOpacity
                                        className={`flex-row items-center justify-between rounded-lg px-4 py-4 mb-2 border ${
                                            isPublic
                                                ? "bg-green-500/10 border-green-500"
                                                : "bg-neutral-900 border-neutral-800"
                                        }`}
                                        onPress={() =>
                                            !loading && setIsPublic(true)
                                        }
                                        activeOpacity={0.7}
                                        disabled={loading}
                                    >
                                        <View className="flex-1 mr-3">
                                            <Text className="text-white font-semibold text-base mb-0.5">
                                                Public
                                            </Text>
                                            <Text className="text-gray-400 text-xs">
                                                Everyone can see this playlist
                                            </Text>
                                        </View>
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

                                    {/* Private Option */}
                                    <TouchableOpacity
                                        className={`flex-row items-center justify-between rounded-lg px-4 py-4 border ${
                                            !isPublic
                                                ? "bg-green-500/10 border-green-500"
                                                : "bg-neutral-900 border-neutral-800"
                                        }`}
                                        onPress={() =>
                                            !loading && setIsPublic(false)
                                        }
                                        activeOpacity={0.7}
                                        disabled={loading}
                                    >
                                        <View className="flex-1 mr-3">
                                            <Text className="text-white font-semibold text-base mb-0.5">
                                                Private
                                            </Text>
                                            <Text className="text-gray-400 text-xs">
                                                Only you can see this playlist
                                            </Text>
                                        </View>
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

                        {/* Footer Actions */}
                        <View className="px-6 py-4 border-t border-neutral-800">
                            <TouchableOpacity
                                className={`py-3.5 rounded-lg ${
                                    loading || !name.trim()
                                        ? "bg-gray-700"
                                        : "bg-green-600"
                                }`}
                                onPress={handleCreate}
                                disabled={loading || !name.trim()}
                                activeOpacity={0.8}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text className="text-white text-center font-bold text-base">
                                        Create Playlist
                                    </Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </Animated.View>
                </Animated.View>
            </KeyboardAvoidingView>
        </Modal>
    );
}
