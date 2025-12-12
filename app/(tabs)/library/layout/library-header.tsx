import { authService } from "@/services";
import type { User } from "@/types/auth";
import { useEffect, useState } from "react";
import { Image, Text, View } from "react-native";

export function LibraryHeader() {
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        loadUserProfile();
    }, []);

    const loadUserProfile = async () => {
        try {
            const userProfile = await authService.getStoredUser();
            setUser(userProfile);
        } catch (error) {
            console.error("Failed to load user profile:", error);
        }
    };

    return (
        <View className="px-5 pt-3 pb-4">
            <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-3">
                    <Image
                        source={{
                            uri: user?.avatar || "https://picsum.photos/40/40",
                        }}
                        className="w-10 h-10 rounded-full"
                    />
                    <Text className="text-white text-3xl font-bold">
                        Thư viện
                    </Text>
                </View>

                {/* <View className="flex-row items-center gap-4">
                    <TouchableOpacity>
                        <Ionicons name="search" size={26} color="white" />
                    </TouchableOpacity>
                    <TouchableOpacity>
                        <Ionicons name="add" size={32} color="white" />
                    </TouchableOpacity>
                </View> */}
            </View>
        </View>
    );
}
