import {
    AlbumCarouselItem,
    type AlbumData,
} from "@/app/(tabs)/home/components/featuring-today/AlbumCarouselItem";
import { CarouselPagination } from "@/app/(tabs)/home/components/featuring-today/CarouselPagination";
import { useRef, useState } from "react";
import { Animated, Dimensions, FlatList, Text, View } from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const CARD_WIDTH = Math.round(SCREEN_WIDTH * 0.75);
const CARD_HEIGHT = 200;
const CARD_SPACING = 12;
const SNAP_INTERVAL = CARD_WIDTH + CARD_SPACING;
const HORIZONTAL_PADDING = Math.round((SCREEN_WIDTH - CARD_WIDTH) / 2);

const NEXT_CARD_SCALE = 0.9;
const NEXT_CARD_OFFSET = 10;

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

const RenderAlbumItem = (scrollX: Animated.Value) =>
    function RenderItem({ item, index }: { item: AlbumData; index: number }) {
        return (
            <AlbumCarouselItem
                item={item}
                index={index}
                scrollX={scrollX}
                cardWidth={CARD_WIDTH}
                cardHeight={CARD_HEIGHT}
                snapInterval={SNAP_INTERVAL}
                nextCardScale={NEXT_CARD_SCALE}
                nextCardOffset={NEXT_CARD_OFFSET}
            />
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
        <View className="bg-transparent pt-4 pb-2">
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
                    renderItem={RenderAlbumItem(scrollX)}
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

            <CarouselPagination
                dataLength={data.length}
                currentIndex={activeIndex}
            />
        </View>
    );
}
