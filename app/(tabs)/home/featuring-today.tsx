import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
    Animated,
    Dimensions,
    FlatList,
    Image,
    ImageSourcePropType,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const CARD_WIDTH = Math.round(SCREEN_WIDTH * 0.75);
const CARD_HEIGHT = 200;
const CARD_SPACING = 12;
const SNAP_INTERVAL = CARD_WIDTH + CARD_SPACING;
const HORIZONTAL_PADDING = Math.round((SCREEN_WIDTH - CARD_WIDTH) / 2);

const NEXT_CARD_SCALE = 0.9;
const NEXT_CARD_OFFSET = 10;

interface AlbumData {
    id: string;
    title: string;
    subtitle: string;
    image: ImageSourcePropType;
    playlistId: string;
}

const data: AlbumData[] = [
    {
        id: "1",
        title: "ENGLISH SONGS",
        subtitle: "New Release",
        image: {
            uri: "https://images.pexels.com/photos/1032650/pexels-photo-1032650.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
        },
        playlistId: "6jdTMw4K4W55JdRzzrxgei",
    },
    {
        id: "2",
        title: "GLOBAL HITS",
        subtitle: "Top Playlist",
        image: {
            uri: "https://images.pexels.com/photos/18274718/pexels-photo-18274718/free-photo-of-thien-nhien-vang-tuyet-dep.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
        },
        playlistId: "34NbomaTu7YuOYnky8nLXL",
    },
    {
        id: "3",
        title: "CHILLHOP PLAYLIST",
        subtitle: "Focus Time",
        image: { uri: "https://picsum.photos/seed/album_x/400/200" },
        playlistId: "6mn9kuAlefrqO6omLQxJ2N",
    },
    {
        id: "4",
        title: "POP ANTHEMS",
        subtitle: "Collection 2025",
        image: {
            uri: "https://images.pexels.com/photos/4034969/pexels-photo-4034969.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
        },
        playlistId: "1WH6WVBwPBz35ZbWsgCpgr",
    },
];

const INFINITE_MULTIPLIER = 20;
const infiniteData: AlbumData[] = Array(INFINITE_MULTIPLIER)
    .fill(data)
    .flat()
    .map((item, index) => ({ ...item, id: `${item.id}-${index}` }));

const INITIAL_INDEX = Math.floor((data.length * INFINITE_MULTIPLIER) / 2);

function AlbumItem({
    item,
    index,
    scrollX,
    activeIndex,
}: {
    item: AlbumData;
    index: number;
    scrollX: Animated.Value;
    activeIndex: number;
}) {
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
        (index - 1) * SNAP_INTERVAL,
        index * SNAP_INTERVAL,
        (index + 1) * SNAP_INTERVAL,
    ];

    const scale = scrollX.interpolate({
        inputRange,
        outputRange: [NEXT_CARD_SCALE, 1, NEXT_CARD_SCALE],
        extrapolate: "clamp",
    });

    const opacity = scrollX.interpolate({
        inputRange,
        outputRange: [0.7, 1, 0.7],
        extrapolate: "clamp",
    });

    const translateY = scrollX.interpolate({
        inputRange,
        outputRange: [NEXT_CARD_OFFSET, 0, NEXT_CARD_OFFSET],
        extrapolate: "clamp",
    });

    return (
        <Animated.View
            style={{
                width: SNAP_INTERVAL,
                height: CARD_HEIGHT,
                paddingHorizontal: CARD_SPACING / 2,
            }}
        >
            <Animated.View
                style={{
                    width: CARD_WIDTH,
                    height: CARD_HEIGHT,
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

const RenderAlbumItem = (scrollX: Animated.Value, activeIndex: number) =>
    function RenderItem({ item, index }: { item: AlbumData; index: number }) {
        return (
            <AlbumItem
                item={item}
                index={index}
                scrollX={scrollX}
                activeIndex={activeIndex}
            />
        );
    };

const Pagination = ({
    dataLength,
    currentIndex,
}: {
    dataLength: number;
    currentIndex: number;
}) => {
    const realIndex = currentIndex % dataLength;
    return (
        <View className="flex-row justify-center mt-4">
            {Array.from({ length: dataLength }).map((_, index) => (
                <View
                    key={index}
                    className={`w-2 h-2 rounded-full mx-1 ${index === realIndex ? "bg-white" : "bg-gray-600"}`}
                />
            ))}
        </View>
    );
};

export default function FeaturingToday() {
    const flatListRef = useRef<FlatList>(null);
    const [activeIndex, setActiveIndex] = useState(INITIAL_INDEX);
    const scrollX = useRef(new Animated.Value(0)).current;
    const isResettingRef = useRef(false);

    const onScroll = (event: any) => {
        const contentOffsetX = event.nativeEvent.contentOffset.x;
        const newIndex = Math.round(contentOffsetX / SNAP_INTERVAL);

        if (!isResettingRef.current) {
            setActiveIndex(newIndex);
        }
    };

    const onScrollEndDrag = (event: any) => {
        const contentOffsetX = event.nativeEvent.contentOffset.x;
        const newIndex = Math.round(contentOffsetX / SNAP_INTERVAL);
        setActiveIndex(newIndex);
    };

    const onMomentumScrollEnd = (event: any) => {
        const contentOffsetX = event.nativeEvent.contentOffset.x;
        const newIndex = Math.round(contentOffsetX / SNAP_INTERVAL);
        const totalItems = infiniteData.length;
        const dataLength = data.length;
        const threshold = dataLength * 2;

        if (newIndex < threshold) {
            isResettingRef.current = true;
            const targetIndex =
                newIndex + dataLength * Math.floor(INFINITE_MULTIPLIER / 2);
            flatListRef.current?.scrollToIndex({
                index: targetIndex,
                animated: false,
            });
            setActiveIndex(targetIndex);
            setTimeout(() => {
                isResettingRef.current = false;
            }, 50);
        } else if (newIndex >= totalItems - threshold) {
            isResettingRef.current = true;
            const targetIndex =
                newIndex - dataLength * Math.floor(INFINITE_MULTIPLIER / 2);
            flatListRef.current?.scrollToIndex({
                index: targetIndex,
                animated: false,
            });
            setActiveIndex(targetIndex);
            setTimeout(() => {
                isResettingRef.current = false;
            }, 50);
        }
    };

    return (
        <View className="bg-transparent pt-6 pb-2">
            <Text
                className="text-white font-extrabold mb-6 pl-6"
                style={{ fontSize: 24 }}
            >
                Nổi bật hôm nay
            </Text>

            <View
                style={{
                    height: CARD_HEIGHT,
                    marginHorizontal: -HORIZONTAL_PADDING,
                }}
            >
                <Animated.FlatList
                    ref={flatListRef}
                    data={infiniteData}
                    renderItem={RenderAlbumItem(scrollX, activeIndex)}
                    keyExtractor={(item) => item.id}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{
                        paddingLeft: 70,
                        paddingRight: HORIZONTAL_PADDING - CARD_SPACING / 2,
                    }}
                    initialScrollIndex={INITIAL_INDEX}
                    getItemLayout={(data, index) => ({
                        length: SNAP_INTERVAL,
                        offset: SNAP_INTERVAL * index,
                        index,
                    })}
                    snapToInterval={SNAP_INTERVAL}
                    decelerationRate="fast"
                    onScroll={Animated.event(
                        [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                        {
                            useNativeDriver: true,
                            listener: onScroll,
                        },
                    )}
                    scrollEventThrottle={16}
                    onScrollEndDrag={onScrollEndDrag}
                    onMomentumScrollEnd={onMomentumScrollEnd}
                />
            </View>

            <Pagination dataLength={data.length} currentIndex={activeIndex} />
        </View>
    );
}
