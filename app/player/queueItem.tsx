import { Ionicons } from "@expo/vector-icons";
import { memo, useMemo } from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

interface Artist {
    id: string;
    name: string;
}

interface Album {
    id: string;
    name: string;
    images: Array<{
        url: string;
        height: number;
        width: number;
    }>;
}

interface QueueItemProps {
    item: {
        id: string;
        name: string;
        artists: Artist[];
        album: Album;
    };
    onRemove: (id: string) => void;
}

export const QueueItem = memo(({ item, onRemove }: QueueItemProps) => {
    const artistNames = useMemo(
        () => item.artists.map((a) => a.name).join(", "),
        [item.artists],
    );

    return (
        <View className="flex-row items-center px-4 py-3">
            <Ionicons
                name="reorder-two"
                size={20}
                color="#666"
                className="mr-3"
            />
            <Image
                source={{ uri: item.album.images[0]?.url }}
                className="w-12 h-12 rounded mr-3"
            />
            <View className="flex-1">
                <Text className="text-white font-semibold" numberOfLines={1}>
                    {item.name}
                </Text>
                <Text className="text-gray-400 text-sm" numberOfLines={1}>
                    {artistNames}
                </Text>
            </View>
            <TouchableOpacity onPress={() => onRemove(item.id)}>
                <Ionicons name="trash-outline" size={20} color="#999" />
            </TouchableOpacity>
        </View>
    );
});

QueueItem.displayName = "QueueItem";
