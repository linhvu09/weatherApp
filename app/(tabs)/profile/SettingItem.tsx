import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";

interface SettingItemProps {
    icon: keyof typeof Ionicons.glyphMap;
    iconColor: string;
    iconBg: string;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    showChevron?: boolean;
}

export function SettingItem({
    icon,
    iconColor,
    iconBg,
    title,
    subtitle,
    onPress,
    showChevron = true,
}: SettingItemProps) {
    return (
        <TouchableOpacity
            onPress={onPress}
            className="flex-row items-center justify-between bg-neutral-900 rounded-xl p-4 mb-3"
            activeOpacity={0.7}
        >
            <View className="flex-row items-center flex-1">
                <View
                    className={`w-10 h-10 ${iconBg} rounded-full items-center justify-center mr-3`}
                >
                    <Ionicons name={icon} size={20} color={iconColor} />
                </View>
                <View className="flex-1">
                    <Text className="text-white text-base font-medium">
                        {title}
                    </Text>
                    {subtitle && (
                        <Text className="text-gray-400 text-xs mt-1">
                            {subtitle}
                        </Text>
                    )}
                </View>
            </View>
            {showChevron && (
                <Ionicons name="chevron-forward" size={20} color="#666" />
            )}
        </TouchableOpacity>
    );
}
