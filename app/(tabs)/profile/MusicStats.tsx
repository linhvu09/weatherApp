import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Dimensions, Text, View } from "react-native";

const { width } = Dimensions.get("window");

export function MusicStats() {
    // Mock data - 7 ngày gần nhất
    const weekData = [
        { day: "T2", hours: 3.2 },
        { day: "T3", hours: 5.8 },
        { day: "T4", hours: 4.1 },
        { day: "T5", hours: 6.5 },
        { day: "T6", hours: 7.2 },
        { day: "T7", hours: 8.5 },
        { day: "CN", hours: 5.3 },
    ];

    const maxHours = Math.max(...weekData.map((d) => d.hours));

    return (
        <View className="px-5 mb-8">
            <View className="flex-row items-center justify-between mb-4">
                <Text className="text-white text-xl font-bold">
                    🎧 Hành trình âm nhạc
                </Text>
                <Ionicons name="trending-up" size={20} color="#1DB954" />
            </View>

            <View className="bg-[#1a1a1a] rounded-2xl p-4 border border-[#2a2a2a]">
                <Text className="text-gray-400 text-xs mb-4">
                    SỐ GIỜ NGHE 7 NGÀY QUA
                </Text>

                <View className="flex-row items-end justify-between h-[100px]">
                    {weekData.map((item, index) => {
                        const height = (item.hours / maxHours) * 100;
                        return (
                            <View
                                key={index}
                                className="items-center flex-1"
                                style={{ marginHorizontal: 2 }}
                            >
                                <Text className="text-white text-[10px] font-semibold mb-1">
                                    {item.hours}h
                                </Text>
                                <LinearGradient
                                    colors={["#1DB954", "#1aa34a"]}
                                    className="w-full rounded-t-lg"
                                    style={{ height: `${height}%` }}
                                />
                                <Text className="text-gray-400 text-[10px] mt-2">
                                    {item.day}
                                </Text>
                            </View>
                        );
                    })}
                </View>

                <View className="flex-row items-center justify-center mt-4 pt-4 border-t border-[#2a2a2a]">
                    <Ionicons name="musical-note" size={16} color="#1DB954" />
                    <Text className="text-gray-400 text-xs ml-2">
                        Trung bình{" "}
                        <Text className="text-white font-semibold">
                            5.8 giờ/ngày
                        </Text>
                    </Text>
                </View>
            </View>
        </View>
    );
}
