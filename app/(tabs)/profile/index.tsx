import { authService, followingService } from "@/services";
import { User } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EditProfileModal } from "./EditProfileModal";
import { SettingItem } from "./SettingItem";

export default function ProfileScreen() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [followingCount, setFollowingCount] = useState(0);
    const [showEditModal, setShowEditModal] = useState(false);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);

    useEffect(() => {
        loadUser();
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadFollowingCount();
        }, []),
    );

    const loadUser = async () => {
        try {
            const userData = await authService.getStoredUser();
            setUser(userData);
        } catch (error) {
            console.error("❌ Lỗi khi tải thông tin người dùng:", error);
        } finally {
            setLoading(false);
        }
    };

    const loadFollowingCount = async () => {
        try {
            const count = await followingService.getFollowingCount();
            setFollowingCount(count);
        } catch (error) {
            console.error("❌ Lỗi khi tải số lượng đang theo dõi:", error);
        }
    };

    const handleQuickChangeAvatar = async () => {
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
        <SafeAreaView className="flex-1 bg-[#080808]" edges={["top"]}>
            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View className="px-6 pt-4 pb-6">
                    <View className="flex-row items-center justify-between mb-8">
                        <Text className="text-white text-2xl font-bold">
                            Hồ sơ của tôi
                        </Text>
                        <TouchableOpacity
                            onPress={() => setShowEditModal(true)}
                            className="bg-neutral-800 rounded-full px-4 py-2 flex-row items-center"
                        >
                            <Ionicons
                                name="create-outline"
                                size={16}
                                color="#fff"
                            />
                            <Text className="text-white text-sm ml-1 font-medium">
                                Chỉnh sửa
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Avatar & Thông tin */}
                    <View className="items-center mb-6">
                        <TouchableOpacity
                            onPress={handleQuickChangeAvatar}
                            activeOpacity={0.8}
                            className="relative mb-4"
                        >
                            {user?.avatar ? (
                                <Image
                                    source={{ uri: user.avatar }}
                                    className="w-24 h-24 rounded-full"
                                />
                            ) : (
                                <View className="w-24 h-24 rounded-full bg-neutral-800 items-center justify-center">
                                    <Ionicons
                                        name="person"
                                        size={48}
                                        color="#666"
                                    />
                                </View>
                            )}

                            {uploadingAvatar && (
                                <View className="absolute inset-0 bg-black/50 rounded-full items-center justify-center">
                                    <ActivityIndicator color="#fff" />
                                </View>
                            )}
                        </TouchableOpacity>

                        <Text className="text-white text-xl font-bold mb-1">
                            {user?.displayName ||
                                user?.username ||
                                "Người dùng"}
                        </Text>

                        {(user as any)?.bio && (
                            <Text className="text-gray-400 text-sm text-center px-8 mb-3">
                                {(user as any).bio}
                            </Text>
                        )}
                    </View>

                    {/* Email & Số điện thoại */}
                    <View className="bg-neutral-900 rounded-xl p-4 mb-4">
                        <View className="mb-3">
                            <Text className="text-gray-400 text-xs mb-1">
                                Email
                            </Text>
                            <Text className="text-white text-sm">
                                {user?.email || "Chưa cập nhật"}
                            </Text>
                        </View>
                        <View>
                            <Text className="text-gray-400 text-xs mb-1">
                                Số điện thoại
                            </Text>
                            <Text className="text-white text-sm">
                                {(user as any)?.phone || "Chưa cập nhật"}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Cài đặt */}
                <View className="px-6 pb-6">
                    <Text className="text-white text-xl font-bold mb-4">
                        Cài đặt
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

                    <SettingItem
                        icon="musical-notes-outline"
                        iconColor="#1DB954"
                        iconBg="bg-green-500/20"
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

                    <SettingItem
                        icon="notifications-outline"
                        iconColor="#EAB308"
                        iconBg="bg-yellow-500/20"
                        title="Thông báo"
                        subtitle="Đang phát triển"
                        onPress={handleDevelopingFeature}
                    />

                    <SettingItem
                        icon="information-circle-outline"
                        iconColor="#9CA3AF"
                        iconBg="bg-gray-500/20"
                        title="Về ứng dụng"
                        subtitle="Đang phát triển"
                        onPress={handleDevelopingFeature}
                    />

                    <SettingItem
                        icon="lock-closed-outline"
                        iconColor="#EF4444"
                        iconBg="bg-red-500/20"
                        title="Quyền riêng tư"
                        subtitle="Đang phát triển"
                        onPress={handleDevelopingFeature}
                    />

                    {/* Đăng xuất */}
                    <TouchableOpacity
                        onPress={handleLogout}
                        className="flex-row items-center justify-center bg-red-500/10 border border-red-500/30 rounded-xl p-4 mt-4"
                    >
                        <Ionicons
                            name="log-out-outline"
                            size={20}
                            color="#EF4444"
                        />
                        <Text className="text-red-500 text-base ml-2 font-semibold">
                            Đăng xuất
                        </Text>
                    </TouchableOpacity>
                </View>

                <View className="h-20" />
            </ScrollView>

            <EditProfileModal
                visible={showEditModal}
                user={user}
                onClose={() => setShowEditModal(false)}
                onSuccess={(updatedUser) => {
                    setUser(updatedUser);
                    setShowEditModal(false);
                }}
            />
        </SafeAreaView>
    );
}
