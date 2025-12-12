import { IconSymbol } from "@/components/ui/icon-symbol";
import { useRouter } from "expo-router";
import { memo } from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface LibraryCardProps {
    title: string;
    count: number;
    icon: string;
    route: string;
    unit?: string;
}

export const LibraryCard = memo(function LibraryCard({
    title,
    count,
    icon,
    route,
    unit = "bài hát",
}: LibraryCardProps) {
    const router = useRouter();

    return (
        <TouchableOpacity
            onPress={() => router.push(route as any)}
            activeOpacity={0.8}
            className="rounded-xl p-4 flex-1 mx-1 mb-2"
            style={{
                backgroundColor: "#1E1E1E",
                shadowColor: "#000",
                shadowOpacity: 0.15,
                shadowRadius: 6,
                shadowOffset: { width: 0, height: 3 },
                elevation: 4,
            }}
        >
            <View className="flex-row items-start justify-between mb-7">
                <View
                    className="w-12 h-12 rounded-xl items-center justify-center"
                    style={{ backgroundColor: "rgba(255,255,255,0.07)" }}
                >
                    <IconSymbol name={icon as any} size={26} color="#fff" />
                </View>
            </View>

            <View>
                <Text
                    className="text-white font-semibold text-[15px] mb-0.5"
                    numberOfLines={1}
                >
                    {title}
                </Text>
                <Text className="text-gray-400 text-[12px]">
                    {count} {unit}
                </Text>
            </View>
        </TouchableOpacity>
    );
});
