import { authService } from "@/services";
import { followingService } from "@/services/following/following.service";
import { User } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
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

    const [editForm, setEditForm] = useState({
        displayName: "",
        bio: "",
        gender: "",
        birthDate: "",
        avatar: "",
        phone: "",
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
                    phone: (userData as any).phone || "",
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
                    phone: editForm.phone,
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

                setEditForm({ ...editForm, avatar: imageUri });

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
        <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View className="px-6 pt-4 pb-6">
                    <View className="flex-row items-center justify-between mb-8">
                        <Text className="text-white text-2xl font-bold">
                            My Profile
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
                                Edit
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Avatar & Info */}
                    <View className="items-center mb-6">
                        <TouchableOpacity
                            onPress={handlePickImage}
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

                            {uploadingImage && (
                                <View className="absolute inset-0 bg-black/50 rounded-full items-center justify-center">
                                    <ActivityIndicator color="#fff" />
                                </View>
                            )}
                        </TouchableOpacity>

                        <Text className="text-white text-xl font-bold mb-1">
                            {user?.displayName || user?.username || "User"}
                        </Text>

                        {(user as any)?.bio && (
                            <Text className="text-gray-400 text-sm text-center px-8 mb-3">
                                {(user as any).bio}
                            </Text>
                        )}
                    </View>

                    {/* Email & Phone */}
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
                                Phone Number
                            </Text>
                            <Text className="text-white text-sm">
                                {(user as any)?.phone || "Chưa cập nhật"}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Settings Section */}
                <View className="px-6 pb-6">
                    <Text className="text-white text-xl font-bold mb-4">
                        Settings
                    </Text>

                    {/* Following */}
                    <TouchableOpacity
                        onPress={handleFollowingPress}
                        className="flex-row items-center justify-between bg-neutral-900 rounded-xl p-4 mb-3"
                    >
                        <View className="flex-row items-center flex-1">
                            <View className="w-10 h-10 bg-green-500/20 rounded-full items-center justify-center mr-3">
                                <Ionicons
                                    name="people-outline"
                                    size={20}
                                    color="#1DB954"
                                />
                            </View>
                            <View className="flex-1">
                                <Text className="text-white text-base font-medium">
                                    Following Artists
                                </Text>
                                <Text className="text-gray-400 text-xs mt-1">
                                    {followingCount} nghệ sĩ
                                </Text>
                            </View>
                        </View>
                        <Ionicons
                            name="chevron-forward"
                            size={20}
                            color="#666"
                        />
                    </TouchableOpacity>

                    {/* Music Language */}
                    <TouchableOpacity
                        onPress={handleDevelopingFeature}
                        className="flex-row items-center justify-between bg-neutral-900 rounded-xl p-4 mb-3"
                    >
                        <View className="flex-row items-center flex-1">
                            <View className="w-10 h-10 bg-blue-500/20 rounded-full items-center justify-center mr-3">
                                <Ionicons
                                    name="language-outline"
                                    size={20}
                                    color="#3B82F6"
                                />
                            </View>
                            <View className="flex-1">
                                <Text className="text-white text-base font-medium">
                                    Music Language(s)
                                </Text>
                                <Text className="text-gray-400 text-xs mt-1">
                                    English, Vietnamese
                                </Text>
                            </View>
                        </View>
                        <Ionicons
                            name="chevron-forward"
                            size={20}
                            color="#666"
                        />
                    </TouchableOpacity>

                    {/* Streaming Quality */}
                    <TouchableOpacity
                        onPress={handleDevelopingFeature}
                        className="flex-row items-center justify-between bg-neutral-900 rounded-xl p-4 mb-3"
                    >
                        <View className="flex-row items-center flex-1">
                            <View className="w-10 h-10 bg-green-500/20 rounded-full items-center justify-center mr-3">
                                <Ionicons
                                    name="musical-notes-outline"
                                    size={20}
                                    color="#1DB954"
                                />
                            </View>
                            <View className="flex-1">
                                <Text className="text-white text-base font-medium">
                                    Streaming Quality
                                </Text>
                                <Text className="text-gray-400 text-xs mt-1">
                                    HD
                                </Text>
                            </View>
                        </View>
                        <Ionicons
                            name="chevron-forward"
                            size={20}
                            color="#666"
                        />
                    </TouchableOpacity>

                    {/* Download Quality */}
                    <TouchableOpacity
                        onPress={handleDevelopingFeature}
                        className="flex-row items-center justify-between bg-neutral-900 rounded-xl p-4 mb-3"
                    >
                        <View className="flex-row items-center flex-1">
                            <View className="w-10 h-10 bg-purple-500/20 rounded-full items-center justify-center mr-3">
                                <Ionicons
                                    name="download-outline"
                                    size={20}
                                    color="#A855F7"
                                />
                            </View>
                            <View className="flex-1">
                                <Text className="text-white text-base font-medium">
                                    Download Quality
                                </Text>
                                <Text className="text-gray-400 text-xs mt-1">
                                    HD
                                </Text>
                            </View>
                        </View>
                        <Ionicons
                            name="chevron-forward"
                            size={20}
                            color="#666"
                        />
                    </TouchableOpacity>

                    {/* Notifications */}
                    <TouchableOpacity
                        onPress={handleDevelopingFeature}
                        className="flex-row items-center justify-between bg-neutral-900 rounded-xl p-4 mb-3"
                    >
                        <View className="flex-row items-center flex-1">
                            <View className="w-10 h-10 bg-yellow-500/20 rounded-full items-center justify-center mr-3">
                                <Ionicons
                                    name="notifications-outline"
                                    size={20}
                                    color="#EAB308"
                                />
                            </View>
                            <View className="flex-1">
                                <Text className="text-white text-base font-medium">
                                    Notifications
                                </Text>
                                <Text className="text-gray-400 text-xs mt-1">
                                    Đang phát triển
                                </Text>
                            </View>
                        </View>
                        <Ionicons
                            name="chevron-forward"
                            size={20}
                            color="#666"
                        />
                    </TouchableOpacity>

                    {/* About */}
                    <TouchableOpacity
                        onPress={handleDevelopingFeature}
                        className="flex-row items-center justify-between bg-neutral-900 rounded-xl p-4 mb-3"
                    >
                        <View className="flex-row items-center flex-1">
                            <View className="w-10 h-10 bg-gray-500/20 rounded-full items-center justify-center mr-3">
                                <Ionicons
                                    name="information-circle-outline"
                                    size={20}
                                    color="#9CA3AF"
                                />
                            </View>
                            <View className="flex-1">
                                <Text className="text-white text-base font-medium">
                                    About App
                                </Text>
                                <Text className="text-gray-400 text-xs mt-1">
                                    Đang phát triển
                                </Text>
                            </View>
                        </View>
                        <Ionicons
                            name="chevron-forward"
                            size={20}
                            color="#666"
                        />
                    </TouchableOpacity>

                    {/* Privacy */}
                    <TouchableOpacity
                        onPress={handleDevelopingFeature}
                        className="flex-row items-center justify-between bg-neutral-900 rounded-xl p-4 mb-3"
                    >
                        <View className="flex-row items-center flex-1">
                            <View className="w-10 h-10 bg-red-500/20 rounded-full items-center justify-center mr-3">
                                <Ionicons
                                    name="lock-closed-outline"
                                    size={20}
                                    color="#EF4444"
                                />
                            </View>
                            <View className="flex-1">
                                <Text className="text-white text-base font-medium">
                                    Privacy
                                </Text>
                                <Text className="text-gray-400 text-xs mt-1">
                                    Đang phát triển
                                </Text>
                            </View>
                        </View>
                        <Ionicons
                            name="chevron-forward"
                            size={20}
                            color="#666"
                        />
                    </TouchableOpacity>

                    {/* Logout */}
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
                                Edit Profile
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
                                    Tap to change avatar
                                </Text>
                            </View>

                            {/* Display Name */}
                            <View className="mb-4">
                                <Text className="text-gray-400 text-sm mb-2">
                                    Display Name
                                </Text>
                                <TextInput
                                    value={editForm.displayName}
                                    onChangeText={(text) =>
                                        setEditForm({
                                            ...editForm,
                                            displayName: text,
                                        })
                                    }
                                    placeholder="Enter your name"
                                    placeholderTextColor="#666"
                                    className="bg-neutral-800 text-white rounded-lg px-4 py-3"
                                />
                            </View>

                            {/* Bio */}
                            <View className="mb-4">
                                <Text className="text-gray-400 text-sm mb-2">
                                    Bio
                                </Text>
                                <TextInput
                                    value={editForm.bio}
                                    onChangeText={(text) =>
                                        setEditForm({ ...editForm, bio: text })
                                    }
                                    placeholder="Tell us about yourself..."
                                    placeholderTextColor="#666"
                                    multiline
                                    numberOfLines={4}
                                    className="bg-neutral-800 text-white rounded-lg px-4 py-3"
                                    style={{ minHeight: 100 }}
                                />
                            </View>

                            {/* Phone Number */}
                            <View className="mb-4">
                                <Text className="text-gray-400 text-sm mb-2">
                                    Phone Number
                                </Text>
                                <TextInput
                                    value={editForm.phone}
                                    onChangeText={(text) =>
                                        setEditForm({
                                            ...editForm,
                                            phone: text,
                                        })
                                    }
                                    placeholder="Enter your phone number"
                                    placeholderTextColor="#666"
                                    keyboardType="phone-pad"
                                    className="bg-neutral-800 text-white rounded-lg px-4 py-3"
                                />
                            </View>

                            {/* Gender */}
                            <View className="mb-4">
                                <Text className="text-gray-400 text-sm mb-2">
                                    Gender
                                </Text>
                                <View className="flex-row gap-3">
                                    {["Male", "Female", "Other"].map(
                                        (gender) => (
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
                                                        editForm.gender ===
                                                        gender
                                                            ? "text-white"
                                                            : "text-gray-400"
                                                    }`}
                                                >
                                                    {gender}
                                                </Text>
                                            </TouchableOpacity>
                                        ),
                                    )}
                                </View>
                            </View>

                            {/* Birth Date */}
                            <View className="mb-6">
                                <Text className="text-gray-400 text-sm mb-2">
                                    Birth Date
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
                                    Save Changes
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => setShowEditModal(false)}
                                className="py-3 items-center"
                            >
                                <Text className="text-gray-400">Cancel</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}
