import { Image, Text, TouchableOpacity, View } from "react-native";

export interface PlaylistGridItem {
    id: string | number;
    title: string;
    subtitle?: string;
    imageUrl?: string;
    playlistId: string;
    artistName?: string;
}

interface PlaylistGridCardProps {
    item: PlaylistGridItem;
    itemSize: number;
    onPress: (item: PlaylistGridItem) => void;
}

export function PlaylistGridCard({
    item,
    itemSize,
    onPress,
}: PlaylistGridCardProps) {
    return (
        <TouchableOpacity
            style={{ width: itemSize }}
            className="mr-5 items-start"
            activeOpacity={0.8}
            onPress={() => onPress(item)}
        >
            <View
                style={{ width: itemSize, height: itemSize }}
                className="bg-white/10 rounded-xl overflow-hidden mb-2 shadow-lg"
            >
                {item.imageUrl ? (
                    <Image
                        source={{ uri: item.imageUrl }}
                        className="w-full h-full"
                        resizeMode="cover"
                    />
                ) : (
                    <View className="w-full h-full bg-gray-600 justify-center items-center">
                        <Text className="text-white text-xl font-bold">♫</Text>
                    </View>
                )}
            </View>

            <View className="h-[36px] justify-start">
                <Text
                    className="text-white text-sm font-semibold tracking-tight"
                    numberOfLines={2}
                >
                    {item.title}
                </Text>
            </View>

            {item.subtitle && (
                <Text
                    className="text-gray-500 text-xs font-medium mt-1"
                    numberOfLines={1}
                >
                    {item.subtitle}
                </Text>
            )}
        </TouchableOpacity>
    );
}
