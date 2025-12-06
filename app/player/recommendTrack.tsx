import { Ionicons } from "@expo/vector-icons";
import { memo } from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

interface RecommendedTrackProps {
    index: number;
}

export const RecommendedTrack = memo(({ index }: RecommendedTrackProps) => (
    <View className="flex-row items-center py-2">
        <Image
            source={{ uri: "https://via.placeholder.com/48" }}
            className="w-12 h-12 rounded mr-3"
        />
        <View className="flex-1">
            <Text className="text-white" numberOfLines={1}>
                Track {index}
            </Text>
            <Text className="text-gray-400 text-sm" numberOfLines={1}>
                Artist {index}
            </Text>
        </View>
        <TouchableOpacity>
            <Ionicons name="ellipsis-vertical" size={20} color="#999" />
        </TouchableOpacity>
    </View>
));

RecommendedTrack.displayName = "RecommendedTrack";
