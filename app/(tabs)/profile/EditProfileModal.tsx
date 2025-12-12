import { authService } from "@/services";
import { User } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import Animated, { SlideInDown } from "react-native-reanimated";

interface EditProfileModalProps {
    visible: boolean;
    user: User | null;
    onClose: () => void;
    onSuccess: (updatedUser: User) => void;
}

export function EditProfileModal({
    visible,
    user,
    onClose,
    onSuccess,
}: EditProfileModalProps) {
    const [uploadingImage, setUploadingImage] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editForm, setEditForm] = useState({
        displayName: user?.displayName || "",
        bio: (user as any)?.bio || "",
        gender: (user as any)?.gender || "",
        birthDate: user?.namSinh
            ? new Date(user.namSinh).toISOString().split("T")[0]
            : "",
        avatar: user?.avatar || "",
        phone: (user as any)?.phone || "",
    });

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
                setUploadingImage(false);
            }
        } catch (error) {
            setUploadingImage(false);
            Alert.alert("Lỗi", "Không thể thay đổi ảnh đại diện");
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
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
                } as User;

                await authService.updateStoredUser(updatedUser);
                onSuccess(updatedUser);
            }
        } catch (error) {
            Alert.alert("Lỗi", "Không thể cập nhật thông tin");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            visible={visible}
            animationType="none"
            transparent
            onRequestClose={onClose}
        >
            <View className="flex-1 bg-black/90 justify-end">
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    className="flex-1 justify-end"
                >
                    <Animated.View
                        entering={SlideInDown.duration(300).springify()}
                        className="bg-[#121212] rounded-t-3xl max-h-[85%]"
                    >
                        {/* Header */}
                        <View className="flex-row items-center justify-between px-6 pt-6 pb-4 border-b border-[#2a2a2a]">
                            <Text className="text-white text-2xl font-bold">
                                Chỉnh sửa hồ sơ
                            </Text>
                            <TouchableOpacity
                                onPress={onClose}
                                className="w-10 h-10 items-center justify-center rounded-full bg-neutral-900"
                            >
                                <Ionicons name="close" size={24} color="#999" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            className="px-6"
                            showsVerticalScrollIndicator={false}
                        >
                            {/* Avatar */}
                            <View className="items-center py-6">
                                <TouchableOpacity
                                    onPress={handlePickImage}
                                    activeOpacity={0.8}
                                    className="relative"
                                >
                                    {/* <LinearGradient
                                        colors={[
                                            "#1DB954",
                                            "#3B82F6",
                                            "#A855F7",
                                        ]}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 1 }}
                                        className="rounded-full p-1"
                                    > */}
                                    {editForm.avatar ? (
                                        <Image
                                            source={{
                                                uri: editForm.avatar,
                                            }}
                                            className="w-[100px] h-[100px] rounded-full bg-neutral-900"
                                        />
                                    ) : (
                                        <View className="w-[100px] h-[100px] rounded-full bg-neutral-900 items-center justify-center">
                                            <Ionicons
                                                name="person"
                                                size={48}
                                                color="#666"
                                            />
                                        </View>
                                    )}
                                    {/* </LinearGradient> */}

                                    <View className="absolute bottom-0 right-0 w-8 h-8 bg-[#1DB954] rounded-full items-center justify-center border-4 border-[#121212]">
                                        <Ionicons
                                            name="camera"
                                            size={16}
                                            color="white"
                                        />
                                    </View>

                                    {uploadingImage && (
                                        <View className="absolute inset-0 bg-black/60 rounded-full items-center justify-center">
                                            <ActivityIndicator color="#1DB954" />
                                        </View>
                                    )}
                                </TouchableOpacity>
                                <Text className="text-gray-400 text-xs mt-3">
                                    Nhấn để thay đổi ảnh đại diện
                                </Text>
                            </View>

                            <View className="mb-4">
                                <Text className="text-gray-400 text-sm mb-2 ml-1">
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
                                    placeholder="Nhập tên của bạn"
                                    placeholderTextColor="#666"
                                    className="bg-[#1a1a1a] text-white rounded-2xl px-4 py-4 border border-[#2a2a2a]"
                                />
                            </View>

                            <View className="mb-4">
                                <Text className="text-gray-400 text-sm mb-2 ml-1">
                                    Tiểu sử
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
                                    className="bg-[#1a1a1a] text-white rounded-2xl px-4 py-4 border border-[#2a2a2a]"
                                    style={{
                                        minHeight: 100,
                                        textAlignVertical: "top",
                                    }}
                                />
                            </View>

                            <View className="mb-4">
                                <Text className="text-gray-400 text-sm mb-2 ml-1">
                                    Số điện thoại
                                </Text>
                                <TextInput
                                    value={editForm.phone}
                                    onChangeText={(text) =>
                                        setEditForm({
                                            ...editForm,
                                            phone: text,
                                        })
                                    }
                                    placeholder="Nhập số điện thoại"
                                    placeholderTextColor="#666"
                                    keyboardType="phone-pad"
                                    className="bg-[#1a1a1a] text-white rounded-2xl px-4 py-4 border border-[#2a2a2a]"
                                />
                            </View>

                            <View className="mb-4">
                                <Text className="text-gray-400 text-sm mb-2 ml-1">
                                    Giới tính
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
                                                className={`flex-1 py-4 rounded-2xl border ${
                                                    editForm.gender === gender
                                                        ? "bg-[#1DB954] border-[#1DB954]"
                                                        : "bg-[#1a1a1a] border-[#2a2a2a]"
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
                                                    {gender === "Male"
                                                        ? "Nam"
                                                        : gender === "Female"
                                                          ? "Nữ"
                                                          : "Khác"}
                                                </Text>
                                            </TouchableOpacity>
                                        ),
                                    )}
                                </View>
                            </View>

                            <View className="mb-6">
                                <Text className="text-gray-400 text-sm mb-2 ml-1">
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
                                    className="bg-[#1a1a1a] text-white rounded-2xl px-4 py-4 border border-[#2a2a2a]"
                                />
                            </View>

                            {/* Actions */}
                            <TouchableOpacity
                                onPress={handleSave}
                                disabled={saving}
                                className="bg-[#1DB954] rounded-full py-4 items-center mb-3"
                                activeOpacity={0.8}
                            >
                                {saving ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text className="text-white font-bold text-lg">
                                        Lưu thay đổi
                                    </Text>
                                )}
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={onClose}
                                className="py-3 items-center mb-6"
                            >
                                <Text className="text-gray-400">Hủy</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </Animated.View>
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
}
