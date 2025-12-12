import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";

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
    const opacity = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
    }));

    return (
        <TouchableOpacity
            onPress={onPress}
            onPressIn={() =>
                (opacity.value = withTiming(0.7, { duration: 100 }))
            }
            onPressOut={() =>
                (opacity.value = withTiming(1, { duration: 100 }))
            }
            activeOpacity={1}
            className="mb-3"
        >
            <Animated.View
                style={animatedStyle}
                className="flex-row items-center justify-between bg-[#1a1a1a] rounded-2xl p-4 border border-[#2a2a2a]"
            >
                <View className="flex-row items-center flex-1">
                    <View
                        className={`w-10 h-10 ${iconBg} rounded-xl items-center justify-center`}
                    >
                        <Ionicons name={icon} size={20} color={iconColor} />
                    </View>
                    <View className="flex-1 ml-3">
                        <Text className="text-white text-base font-semibold">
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
            </Animated.View>
        </TouchableOpacity>
    );
}
