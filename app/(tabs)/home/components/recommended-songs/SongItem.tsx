import { MoreVertical } from "lucide-react-native";
import React from "react";
import {
    Image,
    ImageSourcePropType,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export interface SongItemProps {
    title: string;
    artist: string;
    imageSource: { uri: string } | ImageSourcePropType;
    onPress?: () => void;
    onMenuPress?: () => void;
}

export const SongItem = React.memo(function SongItem({
    title,
    artist,
    imageSource,
    onPress,
    onMenuPress,
}: SongItemProps) {
    return (
        <TouchableOpacity
            className="flex-row items-center py-1 h-16"
            onPress={onPress}
            activeOpacity={0.2}
        >
            <View className="flex-row items-center flex-1">
                <Image
                    source={imageSource}
                    className="w-11 h-11 rounded-sm mr-4"
                    resizeMode="cover"
                />
                <View className="flex-1">
                    <Text
                        className="text-white text-base font-medium"
                        numberOfLines={1}
                    >
                        {title}
                    </Text>
                    <Text className="text-gray-400 text-sm" numberOfLines={1}>
                        {artist}
                    </Text>
                </View>
            </View>

            <TouchableOpacity className="p-2 ml-2" onPress={onMenuPress}>
                <MoreVertical size={20} color="#9ca3af" />
            </TouchableOpacity>
        </TouchableOpacity>
    );
});
