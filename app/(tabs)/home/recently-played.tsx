import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
    Dimensions,
    Image,
    ImageSourcePropType,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

interface PlaylistItem {
    id: string;
    title: string;
    image: ImageSourcePropType;
    artistName: string;
}

const data: PlaylistItem[] = [
    {
        id: "1",
        title: "Inside Out",
        artistName: "The Chainsmokers",
        image: {
            uri: "https://images.pexels.com/photos/1032650/pexels-photo-1032650.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
        },
    },
    {
        id: "2",
        title: "Young",
        artistName: "Halsey",
        image: {
            uri: "https://images.pexels.com/photos/18274718/pexels-photo-18274718/free-photo-of-thien-nhien-vang-tuyet-dep.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
        },
    },
    {
        id: "3",
        title: "Beach House",
        artistName: "The Weeknd",
        image: { uri: "https://picsum.photos/seed/recent_3/160/160" },
    },
    {
        id: "4",
        title: "Kills You",
        artistName: "SZA",
        image: { uri: "https://picsum.photos/seed/recent_4/160/160" },
    },
    {
        id: "5",
        title: "Good Days",
        artistName: "SZA",
        image: { uri: "https://picsum.photos/seed/recent_5/160/160" },
    },
    {
        id: "6",
        title: "Sunset Driver",
        artistName: "Michael Jackson",
        image: { uri: "https://picsum.photos/seed/recent_6/160/160" },
    },
];

const ITEM_HEIGHT = 56;
const IMAGE_SIZE = 56;
const { width } = Dimensions.get("window");
const CARD_WIDTH = width - 32;

function PlaylistCard({ item }: { item: PlaylistItem }): React.JSX.Element {
    const MORE_OPTIONS_SIZE = 28;

    const handlePressCard = () => {
        console.log(`Đang phát: ${item.title}`);
    };

    const handleMoreOptionsPress = (e: any) => {
        e.stopPropagation();
        console.log(`Mở tùy chọn cho: ${item.title}`);
    };

    return (
        <TouchableOpacity
            style={{ width: CARD_WIDTH, height: ITEM_HEIGHT }}
            className="flex-row items-center mb-4"
            onPress={handlePressCard}
            activeOpacity={0.7}
        >
            <View className="flex-row items-center flex-1">
                <View
                    style={{ width: IMAGE_SIZE, height: IMAGE_SIZE }}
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

export default function RecentlyPlayed() {
    const router = useRouter();

    const handleSeeMorePress = () => {
        const sanitizedData = data.map((item) => ({
            ...item,
            imageUrl:
                typeof item.image !== "number" && "uri" in item.image
                    ? item.image.uri
                    : "default_placeholder_url",
            artistName: item.artistName,
            duration: 0,
        }));

        const dataString = JSON.stringify(sanitizedData);

        router.push({
            pathname: `/(tabs)/home/song/list-view` as any,
            params: {
                title: "Bài hát nghe gần đây",
                songsData: dataString,
                sourceType: "recently-played",
            },
        });
    };

    const displayedItems = data.slice(0, 3);

    return (
        <View className="bg-transparent pt-4 pl-2">
            <View className="flex-row justify-between items-center mb-4 px-4">
                <Text
                    className="text-white"
                    style={{ fontSize: 24, fontWeight: "bold" }}
                >
                    Bài hát nghe gần đây
                </Text>

                <TouchableOpacity
                    onPress={handleSeeMorePress}
                    className="flex-row items-center py-1 pr-1"
                    activeOpacity={0.6}
                >
                    <Text className="text-gray-400 text-sm font-semibold mr-1">
                        Xem tất cả
                    </Text>
                    <Ionicons
                        name="chevron-forward"
                        size={16}
                        color="rgb(156 163 175)"
                    />
                </TouchableOpacity>
            </View>

            <View className="px-4">
                {displayedItems.map((item) => (
                    <PlaylistCard key={item.id} item={item} />
                ))}
            </View>
        </View>
    );
}
