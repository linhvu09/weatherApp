import { authService } from "@/services";
import { User } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

export default function GreetingHeader() {
    const hour = new Date().toLocaleString("en-US", {
        timeZone: "Asia/Ho_Chi_Minh",
        hour: "numeric",
        hour12: false,
    });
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

    let greeting = "";
    const h = Number(hour);
    if (h >= 5 && h < 11) greeting = "Chúc buổi sáng vui vẻ";
    else if (h >= 11 && h < 17) greeting = "Chúc buổi chiều dễ chịu";
    else if (h >= 17 && h < 22) greeting = "Chúc buổi tối thư giãn";
    else greeting = "Chúc bạn ngủ ngon";

    return (
        <View className="px-4 py-3">
            <View className="flex-row items-center justify-between">
                {/* Greeting */}
                <View className="flex-1 pr-3">
                    <Text className="text-lg text-gray-400" numberOfLines={1}>
                        👋 Xin chào bạn,
                    </Text>

                    <Text
                        className="text-2xl text-white mt-0.5 font-bold"
                        numberOfLines={1}
                    >
                        {greeting}
                    </Text>
                </View>

                {/* Right icons */}
                <View className="flex-row items-center gap-3">
                    {/* Bell */}
                    <TouchableOpacity
                        activeOpacity={0.8}
                        className="w-10 h-10 items-center justify-center"
                    >
                        <View className="relative">
                            <Ionicons
                                name="notifications-sharp"
                                size={24}
                                color="#9ca3af"
                            />
                            <View className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full" />
                        </View>
                    </TouchableOpacity>

                    {/* Avatar */}
                    <TouchableOpacity activeOpacity={0.85}>
                        <Image
                            source={{
                                uri:
                                    user?.avatar ||
                                    "https://cdn-icons-png.flaticon.com/512/4140/4140037.png",
                            }}
                            className="w-10 h-10 rounded-full border border-white/10"
                        />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}
