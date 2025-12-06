import { authService } from "@/services";
import { User } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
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
                Alert.alert("Thành công", "Đã cập nhật thông tin cá nhân");
            }
        } catch (error) {
            Alert.alert("Lỗi", "Không thể cập nhật thông tin");
        }
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent
            onRequestClose={onClose}
        >
            <View className="flex-1 bg-black/80 justify-end">
                <View className="bg-neutral-900 rounded-t-3xl p-6 max-h-[80%]">
                    {/* Header */}
                    <View className="flex-row items-center justify-between mb-6">
                        <Text className="text-white text-2xl font-bold">
                            Chỉnh sửa hồ sơ
                        </Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={28} color="#999" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {/* Avatar */}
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
                                Nhấn để thay đổi ảnh đại diện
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
                                placeholder="Nhập tên của bạn"
                                placeholderTextColor="#666"
                                className="bg-neutral-800 text-white rounded-lg px-4 py-3"
                            />
                        </View>

                        {/* Bio */}
                        <View className="mb-4">
                            <Text className="text-gray-400 text-sm mb-2">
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
                                className="bg-neutral-800 text-white rounded-lg px-4 py-3"
                                style={{ minHeight: 100 }}
                            />
                        </View>

                        {/* Phone */}
                        <View className="mb-4">
                            <Text className="text-gray-400 text-sm mb-2">
                                Số điện thoại
                            </Text>
                            <TextInput
                                value={editForm.phone}
                                onChangeText={(text) =>
                                    setEditForm({ ...editForm, phone: text })
                                }
                                placeholder="Nhập số điện thoại"
                                placeholderTextColor="#666"
                                keyboardType="phone-pad"
                                className="bg-neutral-800 text-white rounded-lg px-4 py-3"
                            />
                        </View>

                        {/* Gender */}
                        <View className="mb-4">
                            <Text className="text-gray-400 text-sm mb-2">
                                Giới tính
                            </Text>
                            <View className="flex-row gap-3">
                                {["Male", "Female", "Other"].map((gender) => (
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
                                            {gender === "Male"
                                                ? "Nam"
                                                : gender === "Female"
                                                  ? "Nữ"
                                                  : "Khác"}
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

                        {/* Actions */}
                        <TouchableOpacity
                            onPress={handleSave}
                            className="bg-[#1DB954] rounded-full py-4 items-center mb-4"
                        >
                            <Text className="text-white font-bold text-lg">
                                Lưu thay đổi
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={onClose}
                            className="py-3 items-center"
                        >
                            <Text className="text-gray-400">Hủy</Text>
                        </TouchableOpacity>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}
