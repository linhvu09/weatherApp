import { authService, followingService } from "@/services";
import { useLibraryStore } from "@/stores/library.store";
import { User } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Image,
    RefreshControl,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { EditProfileModal } from "./EditProfileModal";
import { MusicStats } from "./MusicStats";
import { SettingItem } from "./SettingItem";
import { TopArtists } from "./TopArtists";

const { width } = Dimensions.get("window");

export default function ProfileScreen() {
    const router = useRouter();
    const { counts, reloadCounts } = useLibraryStore();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [followingCount, setFollowingCount] = useState(0);
    const [showEditModal, setShowEditModal] = useState(false);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);

    // Mock stats - giữ lại hoursListened vì chưa có API
    const [stats, setStats] = useState({
        hoursListened: 328,
    });

    const avatarScale = useSharedValue(1);

    useEffect(() => {
        loadUser();
        reloadCounts();
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadFollowingCount();
            reloadCounts();
        }, []),
    );

    const loadUser = async () => {
        try {
            const userData = await authService.getStoredUser();
            setUser(userData);
        } catch (error) {
            console.error("Lỗi khi tải thông tin người dùng:", error);
        } finally {
            setLoading(false);
        }
    };

    const loadFollowingCount = async () => {
        try {
            const count = await followingService.getFollowingCount();
            setFollowingCount(count);
        } catch (error) {
            console.error("Lỗi khi tải số lượng đang theo dõi:", error);
        }
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await Promise.all([loadUser(), loadFollowingCount(), reloadCounts()]);
        setRefreshing(false);
    }, []);

    const handleQuickChangeAvatar = async () => {
        avatarScale.value = withSpring(1.05, {}, () => {
            avatarScale.value = withSpring(1);
        });

        try {
            const permissionResult =
                await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (!permissionResult.granted) {
                Alert.alert(
                    "Quyền truy cập",
                    "Cần quyền truy cập thư viện ảnh để thay đổi ảnh đại diện",
                );
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            if (!result.canceled && result.assets[0] && user) {
                setUploadingAvatar(true);
                const imageUri = result.assets[0].uri;
                const updatedUser = { ...user, avatar: imageUri };
                await authService.updateStoredUser(updatedUser);
                setUser(updatedUser);
                setUploadingAvatar(false);
                Alert.alert("Thành công", "Đã cập nhật ảnh đại diện");
            }
        } catch (error) {
            setUploadingAvatar(false);
            Alert.alert("Lỗi", "Không thể thay đổi ảnh đại diện");
        }
    };

    const handleLogout = () => {
        Alert.alert("Đăng xuất", "Bạn có chắc chắn muốn đăng xuất?", [
            { text: "Hủy", style: "cancel" },
            {
                text: "Đăng xuất",
                style: "destructive",
                onPress: async () => {
                    try {
                        await authService.logout();
                        router.replace("/auth/login");
                    } catch (error) {
                        Alert.alert("Lỗi", "Không thể đăng xuất");
                    }
                },
            },
        ]);
    };

    const handleDevelopingFeature = () => {
        Alert.alert("Thông báo", "Tính năng đang được phát triển");
    };

    const avatarAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: avatarScale.value }],
    }));

    if (loading) {
        return (
            <SafeAreaView className="flex-1 bg-black">
                <View className="flex-1 justify-center items-center">
                    <ActivityIndicator size="large" color="#1DB954" />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-[#000000]" edges={["top"]}>
            <ScrollView
                className="flex-1"
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#1DB954"
                    />
                }
            >
                {/* Header với Avatar và Stats */}
                <View className="items-center pt-6 pb-8 px-5">
                    {/* Avatar với Gradient Border */}
                    <TouchableOpacity
                        onPress={handleQuickChangeAvatar}
                        activeOpacity={0.9}
                        className="mb-4"
                    >
                        <Animated.View style={avatarAnimatedStyle}>
                            {/* <LinearGradient
                                colors={["#1DB954", "#3B82F6", "#A855F7"]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                className="rounded-full p-1"
                            > */}
                            {user?.avatar ? (
                                <Image
                                    source={{ uri: user.avatar }}
                                    className="w-[120px] h-[120px] rounded-full bg-neutral-900"
                                />
                            ) : (
                                <View className="w-[120px] h-[120px] rounded-full bg-neutral-900 items-center justify-center">
                                    <Ionicons
                                        name="person"
                                        size={56}
                                        color="#666"
                                    />
                                </View>
                            )}
                            {/* </LinearGradient> */}

                            {/* Camera Icon */}
                            <View className="absolute bottom-0 right-0 w-10 h-10 bg-[#1DB954] rounded-full items-center justify-center border-4 border-black">
                                <Ionicons
                                    name="camera"
                                    size={18}
                                    color="#fff"
                                />
                            </View>

                            {uploadingAvatar && (
                                <View className="absolute inset-0 bg-black/60 rounded-full items-center justify-center">
                                    <ActivityIndicator color="#1DB954" />
                                </View>
                            )}
                        </Animated.View>
                    </TouchableOpacity>

                    {/* Username */}
                    <Text className="text-white text-[28px] font-bold mb-1">
                        {user?.displayName || user?.username || "Người dùng"}
                    </Text>

                    {/* Subtitle */}
                    <Text className="text-gray-400 text-sm mb-6">
                        🎵 Music Lover
                    </Text>

                    {/* Stats Row */}
                    <View className="flex-row w-full justify-around px-4">
                        <View className="items-center">
                            <Text className="text-white text-2xl font-bold">
                                {counts.likedSongs}
                            </Text>
                            <Text className="text-gray-400 text-xs mt-1">
                                Bài hát
                            </Text>
                        </View>
                        <View className="w-px h-12 bg-gray-800" />
                        <View className="items-center">
                            <Text className="text-white text-2xl font-bold">
                                {stats.hoursListened}
                            </Text>
                            <Text className="text-gray-400 text-xs mt-1">
                                Giờ nghe
                            </Text>
                        </View>
                        <View className="w-px h-12 bg-gray-800" />
                        <View className="items-center">
                            <Text className="text-white text-2xl font-bold">
                                {counts.playlists}
                            </Text>
                            <Text className="text-gray-400 text-xs mt-1">
                                Playlist
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Thông tin cá nhân */}
                <View className="px-5 mb-8">
                    <View className="bg-[#1a1a1a] rounded-2xl p-4 border border-[#2a2a2a]">
                        <View className="flex-row items-center justify-between mb-3">
                            <View className="flex-row items-center flex-1">
                                <Ionicons
                                    name="mail"
                                    size={20}
                                    color="#9ca3af"
                                />
                                <View className="ml-3 flex-1">
                                    <Text className="text-gray-400 text-xs">
                                        Email
                                    </Text>
                                    <Text className="text-white text-sm mt-1">
                                        {user?.email || "Chưa cập nhật"}
                                    </Text>
                                </View>
                            </View>
                            {user?.email && (
                                <Ionicons
                                    name="checkmark-circle"
                                    size={20}
                                    color="#1DB954"
                                />
                            )}
                        </View>

                        <View className="h-px bg-[#2a2a2a] my-3" />

                        <View className="flex-row items-center justify-between">
                            <View className="flex-row items-center flex-1">
                                <Ionicons
                                    name="call"
                                    size={20}
                                    color="#9ca3af"
                                />
                                <View className="ml-3 flex-1">
                                    <Text className="text-gray-400 text-xs">
                                        Số điện thoại
                                    </Text>
                                    <Text className="text-white text-sm mt-1">
                                        {(user as any)?.phone ||
                                            "Chưa cập nhật"}
                                    </Text>
                                </View>
                            </View>
                            {(user as any)?.phone && (
                                <Ionicons
                                    name="checkmark-circle"
                                    size={20}
                                    color="#1DB954"
                                />
                            )}
                        </View>

                        <TouchableOpacity
                            onPress={() => setShowEditModal(true)}
                            className="absolute top-4 right-4"
                            activeOpacity={0.7}
                        >
                            <Ionicons
                                name="create-outline"
                                size={20}
                                color="#1DB954"
                            />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Music Stats */}
                <MusicStats />

                {/* Top Artists */}
                <TopArtists />

                {/* Settings */}
                <View className="px-5 pb-6">
                    <Text className="text-white text-xl font-bold mb-4">
                        Cài đặt
                    </Text>

                    {/* Music Preferences */}
                    <Text className="text-gray-400 text-sm font-semibold mb-3 ml-1">
                        TÙY CHỌN ÂM NHẠC
                    </Text>

                    <SettingItem
                        icon="people-outline"
                        iconColor="#1DB954"
                        iconBg="bg-green-500/20"
                        title="Nghệ sĩ đang theo dõi"
                        subtitle={`${followingCount} nghệ sĩ`}
                        onPress={handleDevelopingFeature}
                    />

                    <SettingItem
                        icon="language-outline"
                        iconColor="#3B82F6"
                        iconBg="bg-blue-500/20"
                        title="Ngôn ngữ âm nhạc"
                        subtitle="English, Vietnamese"
                        onPress={handleDevelopingFeature}
                    />

                    {/* Playback Quality */}
                    <Text className="text-gray-400 text-sm font-semibold mb-3 ml-1 mt-6">
                        CHẤT LƯỢNG PHÁT
                    </Text>

                    <SettingItem
                        icon="musical-notes-outline"
                        iconColor="#A855F7"
                        iconBg="bg-purple-500/20"
                        title="Chất lượng phát trực tuyến"
                        subtitle="HD"
                        onPress={handleDevelopingFeature}
                    />

                    <SettingItem
                        icon="download-outline"
                        iconColor="#A855F7"
                        iconBg="bg-purple-500/20"
                        title="Chất lượng tải xuống"
                        subtitle="HD"
                        onPress={handleDevelopingFeature}
                    />

                    {/* System */}
                    <Text className="text-gray-400 text-sm font-semibold mb-3 ml-1 mt-6">
                        HỆ THỐNG
                    </Text>

                    <SettingItem
                        icon="notifications-outline"
                        iconColor="#EAB308"
                        iconBg="bg-yellow-500/20"
                        title="Thông báo"
                        subtitle="Đã bật"
                        onPress={handleDevelopingFeature}
                    />

                    <SettingItem
                        icon="information-circle-outline"
                        iconColor="#9CA3AF"
                        iconBg="bg-gray-500/20"
                        title="Về ứng dụng"
                        subtitle="Phiên bản 1.0.0"
                        onPress={handleDevelopingFeature}
                    />

                    <SettingItem
                        icon="lock-closed-outline"
                        iconColor="#EF4444"
                        iconBg="bg-red-500/20"
                        title="Quyền riêng tư"
                        subtitle="Đã bật"
                        onPress={handleDevelopingFeature}
                        showChevron={true}
                    />

                    {/* Logout */}
                    <TouchableOpacity
                        onPress={handleLogout}
                        className="flex-row items-center justify-center border-2 border-red-500/40 rounded-2xl p-4 mt-6"
                        activeOpacity={0.7}
                    >
                        <Ionicons
                            name="log-out-outline"
                            size={22}
                            color="#EF4444"
                        />
                        <Text className="text-red-500 text-base ml-2 font-bold">
                            Đăng xuất
                        </Text>
                    </TouchableOpacity>
                </View>

                <View className="h-24" />
            </ScrollView>

            <EditProfileModal
                visible={showEditModal}
                user={user}
                onClose={() => setShowEditModal(false)}
                onSuccess={(updatedUser) => {
                    setUser(updatedUser);
                    setShowEditModal(false);
                    Alert.alert("Thành công", "Đã cập nhật hồ sơ");
                }}
            />
        </SafeAreaView>
    );
}
