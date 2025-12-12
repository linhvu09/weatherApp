import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    Image,
    ImageSourcePropType,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export interface RecentlyPlayedItem {
    id: string;
    title: string;
    image: ImageSourcePropType;
    artistName: string;
}

interface RecentlyPlayedCardProps {
    item: RecentlyPlayedItem;
    cardWidth: number;
    imageSize: number;
    itemHeight: number;
    onPress?: (item: RecentlyPlayedItem) => void;
    onMorePress?: (item: RecentlyPlayedItem) => void;
}

export function RecentlyPlayedCard({
    item,
    cardWidth,
    imageSize,
    itemHeight,
    onPress,
    onMorePress,
}: RecentlyPlayedCardProps): React.JSX.Element {
    const MORE_OPTIONS_SIZE = 28;

    const handlePressCard = () => {
        if (onPress) {
            onPress(item);
        } else {
            console.log(`Đang phát: ${item.title}`);
        }
    };

    const handleMoreOptionsPress = (e: any) => {
        e.stopPropagation();
        if (onMorePress) {
            onMorePress(item);
        } else {
            console.log(`Mở tùy chọn cho: ${item.title}`);
        }
    };

    return (
        <TouchableOpacity
            style={{ width: cardWidth, height: itemHeight }}
            className="flex-row items-center mb-4"
            onPress={handlePressCard}
            activeOpacity={0.7}
        >
            <View className="flex-row items-center flex-1">
                <View
                    style={{ width: imageSize, height: imageSize }}
                    className="rounded-xl overflow-hidden mr-3 shadow-lg shadow-white/10"
                >
                    <Image
                        source={item.image}
                        className="w-full h-full"
                        resizeMode="cover"
                    />
                </View>

                <View className="flex-1 mr-2">
                    <Text
                        className="text-white text-base font-medium"
                        numberOfLines={1}
                    >
                        {item.title}
                    </Text>
                    <Text
                        className="text-gray-400 text-xs mt-1"
                        numberOfLines={1}
                    >
                        {item.artistName}
                    </Text>
                </View>
            </View>

            <TouchableOpacity
                style={{
                    width: MORE_OPTIONS_SIZE,
                    height: MORE_OPTIONS_SIZE,
                }}
                className="items-center justify-center px-1"
                onPress={handleMoreOptionsPress}
            >
                <Ionicons name="ellipsis-vertical" size={18} color="gray" />
            </TouchableOpacity>
        </TouchableOpacity>
    );
}
