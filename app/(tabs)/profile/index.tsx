import { authService } from "@/services";
import { followingService } from "@/services/following/following.service";
import { User } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    Modal,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [followingCount, setFollowingCount] = useState(0);
    const [showEditModal, setShowEditModal] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);

    // Edit form state
    const [editForm, setEditForm] = useState({
        displayName: "",
        bio: "",
        gender: "",
        birthDate: "",
        avatar: "",
    });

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
            if (userData) {
                setEditForm({
                    displayName: userData.displayName || "",
                    bio: (userData as any).bio || "",
                    gender: (userData as any).gender || "",
                    birthDate: userData.namSinh
                        ? new Date(userData.namSinh).toISOString().split("T")[0]
                        : "",
                    avatar: userData.avatar || "",
                });
            }
        } catch (error) {
            console.error("❌ Lỗi load user:", error);
        } finally {
            setLoading(false);
        }
    };

    const loadFollowingCount = async () => {
        try {
            const count = await followingService.getFollowingCount();
            setFollowingCount(count);
        } catch (error) {
            console.error("Error loading following count:", error);
        }
    };

    const handleLogout = () => {
        Alert.alert("Đăng xuất", "Bạn có chắc chắn muốn đăng xuất?", [
            {
                text: "Hủy",
                style: "cancel",
            },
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

    const handleFollowingPress = () => {
        router.push("/(tabs)/library/artists");
    };

    const handleSaveProfile = async () => {
        try {
            if (user) {
                const updatedUser = {
                    ...user,
                    displayName: editForm.displayName || user.displayName,
                    namSinh: editForm.birthDate
                        ? new Date(editForm.birthDate)
                        : user.namSinh,
                    avatar: editForm.avatar || user.avatar,
                    bio: editForm.bio,
                    gender: editForm.gender,
                } as any;

                await authService.updateStoredUser(updatedUser);
                setUser(updatedUser);
                setShowEditModal(false);
                Alert.alert("Thành công", "Đã cập nhật thông tin cá nhân");
            }
        } catch (error) {
            Alert.alert("Lỗi", "Không thể cập nhật thông tin");
        }
    };

    const handlePickImage = async () => {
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

            if (!result.canceled && result.assets[0]) {
                setUploadingImage(true);
                const imageUri = result.assets[0].uri;

                // Update form state
                setEditForm({ ...editForm, avatar: imageUri });

                // Update user immediately
                if (user) {
                    const updatedUser = { ...user, avatar: imageUri };
                    await authService.updateStoredUser(updatedUser);
                    setUser(updatedUser);
                }

                setUploadingImage(false);
                Alert.alert("Thành công", "Đã cập nhật ảnh đại diện");
            }
        } catch (error) {
            setUploadingImage(false);
            Alert.alert("Lỗi", "Không thể thay đổi ảnh đại diện");
        }
    };

    if (loading) {
        return (
            <SafeAreaView className="flex-1 bg-black">
                <View className="flex-1 justify-center items-center">
                    <Text className="text-white">Đang tải...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                {/* Header with Gradient */}
                <LinearGradient
                    colors={["#139dc4ff", "#73d7cbff", "#000000"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                    className="pb-8"
                >
                    <View className="px-6 pt-4">
                        <Text className="text-white text-2xl font-bold mb-8">
                            Hồ sơ
                        </Text>

                        {/* Avatar & Name */}
                        <View className="items-center">
                            <TouchableOpacity
                                onPress={handlePickImage}
                                activeOpacity={0.8}
                                className="relative"
                            >
                                {user?.avatar ? (
                                    <Image
                                        source={{ uri: user.avatar }}
                                        className="w-32 h-32 rounded-full mb-4 border-4 border-white"
                                    />
                                ) : (
                                    <View className="w-32 h-32 rounded-full bg-white/20 items-center justify-center mb-4 border-4 border-white">
                                        <Ionicons
                                            name="person"
                                            size={64}
                                            color="#fff"
                                        />
                                    </View>
                                )}

                                {/* Camera Icon Overlay */}
                                <View className="absolute bottom-6 right-0 w-10 h-10 bg-[#1DB954] rounded-full items-center justify-center border-2 border-white">
                                    <Ionicons
                                        name="camera"
                                        size={20}
                                        color="white"
                                    />
                                </View>

                                {uploadingImage && (
                                    <View className="absolute inset-0 bg-black/50 rounded-full items-center justify-center">
                                        <ActivityIndicator
                                            size="large"
                                            color="#fff"
                                        />
                                    </View>
                                )}
                            </TouchableOpacity>

                            <Text className="text-white text-3xl font-bold mb-1">
                                {user?.displayName || user?.username || "User"}
                            </Text>

                            {user?.displayName && (
                                <Text className="text-white/80 mb-2">
                                    @{user.username}
                                </Text>
                            )}

                            {user?.email && (
                                <Text className="text-white/60 text-sm mb-4">
                                    {user.email}
                                </Text>
                            )}

                            {/* Bio */}
                            {(user as any)?.bio && (
                                <Text className="text-white/70 text-sm text-center px-8 mb-4">
                                    {(user as any).bio}
                                </Text>
                            )}

                            {/* Edit Button */}
                            <TouchableOpacity
                                onPress={() => setShowEditModal(true)}
                                className="bg-white/20 backdrop-blur-xl rounded-full px-6 py-2 mt-2"
                            >
                                <Text className="text-white font-semibold">
                                    Chỉnh sửa hồ sơ
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </LinearGradient>

                {/* Stats Section */}
                <View className="px-6 py-6">
                    <TouchableOpacity
                        onPress={handleFollowingPress}
                        activeOpacity={0.7}
                        className="bg-neutral-900 rounded-2xl p-6 mb-4"
                    >
                        <View className="flex-row items-center justify-between">
                            <View className="flex-row items-center flex-1">
                                <View className="w-12 h-12 bg-[#1DB954]/20 rounded-full items-center justify-center mr-4">
                                    <Ionicons
                                        name="person-outline"
                                        size={24}
                                        color="#1DB954"
                                    />
                                </View>
                                <View className="flex-1">
                                    <Text className="text-white text-lg font-semibold">
                                        Nghệ sĩ đang theo dõi
                                    </Text>
                                    <Text className="text-gray-400 text-sm mt-1">
                                        {followingCount} nghệ sĩ
                                    </Text>
                                </View>
                            </View>
                            <Ionicons
                                name="chevron-forward"
                                size={24}
                                color="#666"
                            />
                        </View>
                    </TouchableOpacity>

                    {/* Account Settings */}
                    <View className="bg-neutral-900 rounded-2xl p-6 mb-4">
                        <View className="flex-row items-center mb-4">
                            <View className="w-12 h-12 bg-blue-500/20 rounded-full items-center justify-center mr-4">
                                <Ionicons
                                    name="settings-outline"
                                    size={24}
                                    color="#3B82F6"
                                />
                            </View>
                            <Text className="text-white text-lg font-semibold">
                                Cài đặt tài khoản
                            </Text>
                        </View>

                        {/* Display Name */}
                        <View className="mb-4 pb-4 border-b border-neutral-800">
                            <Text className="text-gray-400 text-sm mb-1">
                                Tên hiển thị
                            </Text>
                            <Text className="text-white text-base">
                                {user?.displayName || "Chưa đặt"}
                            </Text>
                        </View>

                        {/* Gender */}
                        {(user as any)?.gender && (
                            <View className="mb-4 pb-4 border-b border-neutral-800">
                                <Text className="text-gray-400 text-sm mb-1">
                                    Giới tính
                                </Text>
                                <Text className="text-white text-base">
                                    {(user as any).gender}
                                </Text>
                            </View>
                        )}

                        {/* Birth Date */}
                        {user?.namSinh && (
                            <View>
                                <Text className="text-gray-400 text-sm mb-1">
                                    Ngày sinh
                                </Text>
                                <Text className="text-white text-base">
                                    {new Date(user.namSinh).toLocaleDateString(
                                        "vi-VN",
                                    )}
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Logout Button */}
                    <TouchableOpacity
                        onPress={handleLogout}
                        className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 mb-4"
                        activeOpacity={0.7}
                    >
                        <View className="flex-row items-center justify-center">
                            <Ionicons
                                name="log-out-outline"
                                size={24}
                                color="#EF4444"
                            />
                            <Text className="text-red-500 text-base ml-3 font-semibold">
                                Đăng xuất
                            </Text>
                        </View>
                    </TouchableOpacity>
                </View>

                <View className="h-20" />
            </ScrollView>

            {/* Edit Profile Modal */}
            <Modal
                visible={showEditModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowEditModal(false)}
            >
                <View className="flex-1 bg-black/80 justify-end">
                    <View className="bg-neutral-900 rounded-t-3xl p-6 max-h-[80%]">
                        <View className="flex-row items-center justify-between mb-6">
                            <Text className="text-white text-2xl font-bold">
                                Chỉnh sửa hồ sơ
                            </Text>
                            <TouchableOpacity
                                onPress={() => setShowEditModal(false)}
                            >
                                <Ionicons name="close" size={28} color="#999" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            {/* Avatar Upload */}
                            <View className="mb-6 items-center">
                                <TouchableOpacity
                                    onPress={handlePickImage}
                                    activeOpacity={0.8}
                                    className="relative"
                                >
                                    {editForm.avatar ? (
                                        <Image
                                            source={{ uri: editForm.avatar }}
                                            className="w-24 h-24 rounded-full border-4 border-neutral-700"
                                        />
                                    ) : (
                                        <View className="w-24 h-24 rounded-full bg-neutral-800 items-center justify-center border-4 border-neutral-700">
                                            <Ionicons
                                                name="person"
                                                size={48}
                                                color="#666"
                                            />
                                        </View>
                                    )}

                                    <View className="absolute bottom-0 right-0 w-8 h-8 bg-[#1DB954] rounded-full items-center justify-center border-2 border-neutral-900">
                                        <Ionicons
                                            name="camera"
                                            size={16}
                                            color="white"
                                        />
                                    </View>

                                    {uploadingImage && (
                                        <View className="absolute inset-0 bg-black/50 rounded-full items-center justify-center">
                                            <ActivityIndicator color="#fff" />
                                        </View>
                                    )}
                                </TouchableOpacity>
                                <Text className="text-gray-400 text-sm mt-2">
                                    Chạm để thay đổi ảnh đại diện
                                </Text>
                            </View>
                            {/* Display Name */}
                            <View className="mb-4">
                                <Text className="text-gray-400 text-sm mb-2">
                                    Tên hiển thị
                                </Text>
                                <TextInput
                                    value={editForm.displayName}
                                    onChangeText={(text) =>
                                        setEditForm({
                                            ...editForm,
                                            displayName: text,
                                        })
                                    }
                                    placeholder="Nhập tên hiển thị"
                                    placeholderTextColor="#666"
                                    className="bg-neutral-800 text-white rounded-lg px-4 py-3"
                                />
                            </View>

                            {/* Bio */}
                            <View className="mb-4">
                                <Text className="text-gray-400 text-sm mb-2">
                                    Mô tả giới thiệu
                                </Text>
                                <TextInput
                                    value={editForm.bio}
                                    onChangeText={(text) =>
                                        setEditForm({ ...editForm, bio: text })
                                    }
                                    placeholder="Viết vài dòng về bạn..."
                                    placeholderTextColor="#666"
                                    multiline
                                    numberOfLines={4}
                                    className="bg-neutral-800 text-white rounded-lg px-4 py-3"
                                    style={{ minHeight: 100 }}
                                />
                            </View>

                            {/* Gender */}
                            <View className="mb-4">
                                <Text className="text-gray-400 text-sm mb-2">
                                    Giới tính
                                </Text>
                                <View className="flex-row gap-3">
                                    {["Nam", "Nữ", "Khác"].map((gender) => (
                                        <TouchableOpacity
                                            key={gender}
                                            onPress={() =>
                                                setEditForm({
                                                    ...editForm,
                                                    gender,
                                                })
                                            }
                                            className={`flex-1 py-3 rounded-lg ${
                                                editForm.gender === gender
                                                    ? "bg-[#1DB954]"
                                                    : "bg-neutral-800"
                                            }`}
                                        >
                                            <Text
                                                className={`text-center font-semibold ${
                                                    editForm.gender === gender
                                                        ? "text-white"
                                                        : "text-gray-400"
                                                }`}
                                            >
                                                {gender}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            {/* Birth Date */}
                            <View className="mb-6">
                                <Text className="text-gray-400 text-sm mb-2">
                                    Ngày sinh
                                </Text>
                                <TextInput
                                    value={editForm.birthDate}
                                    onChangeText={(text) =>
                                        setEditForm({
                                            ...editForm,
                                            birthDate: text,
                                        })
                                    }
                                    placeholder="YYYY-MM-DD"
                                    placeholderTextColor="#666"
                                    className="bg-neutral-800 text-white rounded-lg px-4 py-3"
                                />
                            </View>

                            {/* Save Button */}
                            <TouchableOpacity
                                onPress={handleSaveProfile}
                                className="bg-[#1DB954] rounded-full py-4 items-center mb-4"
                            >
                                <Text className="text-white font-bold text-lg">
                                    Lưu thay đổi
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => setShowEditModal(false)}
                                className="py-3 items-center"
                            >
                                <Text className="text-gray-400">Hủy</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}
