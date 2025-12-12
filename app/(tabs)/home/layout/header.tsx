import { Ionicons } from "@expo/vector-icons";
import { Image, Text, TouchableOpacity, View } from "react-native";

export default function GreetingHeader() {
    const hour = new Date().getHours();

    // Tạo câu chào theo giờ
    let greeting = "";
    if (hour >= 5 && hour < 11) {
        greeting = "Chúc buổi sáng vui vẻ";
    } else if (hour >= 11 && hour < 17) {
        greeting = "Chúc buổi chiều dễ chịu";
    } else if (hour >= 17 && hour < 22) {
        greeting = "Chúc buổi tối thư giãn";
    } else {
        greeting = "Chúc bạn ngủ ngon";
    }

    return (
        <View className="rounded-3xl mt-3 px-5 py-4">
            <View className="flex-row items-center justify-between">
                {/* Greeting */}
                <View>
                    <Text className="text-lg text-gray-400">
                        👋 Xin chào bạn,
                    </Text>

                    <Text className="text-3xl text-gray-100 mt-1 font-semibold">
                        {greeting}
                    </Text>
                </View>

                {/* Notification + Avatar */}
                <View className="flex-row items-center pr-1">
                    {/* Bell */}
                    <TouchableOpacity
                        activeOpacity={0.8}
                        style={{ marginRight: 18 }}
                    >
                        <View className="relative">
                            <Ionicons
                                name="notifications-sharp"
                                size={27}
                                color="#9ca3af"
                            />
                            <View className="absolute top-[3px] right-[1px] w-2.5 h-2.5 bg-white rounded-full" />
                        </View>
                    </TouchableOpacity>

                    {/* Avatar */}
                    <TouchableOpacity activeOpacity={0.85}>
                        <Image
                            source={{
                                uri: "https://cdn-icons-png.flaticon.com/512/4140/4140037.png",
                            }}
                            className="w-12 h-12 rounded-full"
                            style={{
                                borderWidth: 1,
                                borderColor: "rgba(255,255,255,0.15)",
                            }}
                        />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}
