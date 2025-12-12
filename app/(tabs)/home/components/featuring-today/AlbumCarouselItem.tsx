import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
    Animated,
    Image,
    ImageSourcePropType,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export interface AlbumData {
    id: string;
    title: string;
    subtitle: string;
    image: ImageSourcePropType;
    playlistId: string;
}

interface AlbumCarouselItemProps {
    item: AlbumData;
    index: number;
    scrollX: Animated.Value;
    cardWidth: number;
    cardHeight: number;
    snapInterval: number;
    nextCardScale: number;
    nextCardOffset: number;
}

export function AlbumCarouselItem({
    item,
    index,
    scrollX,
    cardWidth,
    cardHeight,
    snapInterval,
    nextCardScale,
    nextCardOffset,
}: AlbumCarouselItemProps) {
    const router = useRouter();

    const handlePress = () => {
        const imageUri =
            typeof item.image === "number"
                ? item.image.toString()
                : Array.isArray(item.image)
                  ? (item.image[0]?.uri ?? "")
                  : (item.image.uri ?? "");

        const originalId = item.id.split("-")[0];

        router.push({
            pathname: `/(tabs)/home/playlist/${originalId}` as any,
            params: {
                albumTitle: item.title,
                subtitle: item.subtitle,
                image: imageUri,
                playlistId: item.playlistId,
            },
        });
    };

    const inputRange = [
        (index - 1) * snapInterval,
        index * snapInterval,
        (index + 1) * snapInterval,
    ];

    const scale = scrollX.interpolate({
        inputRange,
        outputRange: [nextCardScale, 1, nextCardScale],
        extrapolate: "clamp",
    });

    const opacity = scrollX.interpolate({
        inputRange,
        outputRange: [0.7, 1, 0.7],
        extrapolate: "clamp",
    });

    const translateY = scrollX.interpolate({
        inputRange,
        outputRange: [nextCardOffset, 0, nextCardOffset],
        extrapolate: "clamp",
    });

    return (
        <Animated.View
            style={{
                width: snapInterval,
                height: cardHeight,
                paddingHorizontal: (snapInterval - cardWidth) / 2,
            }}
        >
            <Animated.View
                style={{
                    width: cardWidth,
                    height: cardHeight,
                    transform: [{ scale }, { translateY }],
                    opacity,
                }}
            >
                <TouchableOpacity
                    onPress={handlePress}
                    style={{
                        width: "100%",
                        height: "100%",
                    }}
                    className="rounded-xl overflow-hidden relative shadow-2xl shadow-black/80 bg-gray-900"
                >
                    <Image
                        source={item.image}
                        style={{ opacity: 0.8 }}
                        className="w-full h-full absolute"
                        resizeMode="cover"
                    />
                    <LinearGradient
                        colors={["transparent", "rgba(0,0,0,0.9)"]}
                        style={{
                            position: "absolute",
                            left: 0,
                            right: 0,
                            bottom: 0,
                            height: "100%",
                        }}
                    />
                    <View className="absolute bottom-0 left-0 right-0 p-4">
                        <Text
                            className="text-orange-300 text-xs font-semibold uppercase tracking-wider mb-1"
                            numberOfLines={1}
                        >
                            {item.subtitle}
                        </Text>
                        <Text
                            className="text-white text-3xl font-extrabold leading-9"
                            numberOfLines={2}
                        >
                            {item.title}
                        </Text>
                    </View>
                </TouchableOpacity>
            </Animated.View>
        </Animated.View>
    );
}
