import { memo } from "react";
import { Image, Text, View } from "react-native";

interface Props {
    track: any;
    artistNames: string;
}

const NextTrackPreview = memo(({ track, artistNames }: Props) => (
    <View className="flex-row items-center bg-neutral-900 rounded-lg p-2">
        <Image
            source={{ uri: track?.album?.images?.[0]?.url }}
            className="w-12 h-12 rounded mr-3"
        />
        <View className="flex-1">
            <Text className="text-white font-semibold" numberOfLines={1}>
                {track?.name}
            </Text>
            <Text className="text-gray-400 text-sm" numberOfLines={1}>
                {artistNames}
            </Text>
        </View>
    </View>
));

export default NextTrackPreview;
NextTrackPreview.displayName = "NextTrackPreview";
