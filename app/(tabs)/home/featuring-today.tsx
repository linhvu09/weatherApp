import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
    FlatList,
    Image,
    ImageSourcePropType,
    ListRenderItem,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const CARD_WIDTH = 320;
const CARD_HEIGHT = 180;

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
        image: {
            uri: "https://picsum.photos/seed/album_x/400/200",
        },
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

function AlbumItem({ item }: { item: AlbumData }) {
    const router = useRouter();

    const handlePress = () => {
        let imageUri: string;

        if (typeof item.image === "number") {
            imageUri = item.image.toString();
        } else if (Array.isArray(item.image)) {
            imageUri = item.image[0]?.uri ?? "";
        } else {
            imageUri = item.image.uri ?? "";
        }

        router.push({
            pathname: `/(tabs)/home/playlist/${item.id}` as any,
            params: {
                albumTitle: item.title,
                subtitle: item.subtitle,
                image: imageUri,
                playlistId: item.playlistId,
            },
        });
    };

    return (
        <TouchableOpacity
            onPress={handlePress}
            style={{ width: CARD_WIDTH, height: CARD_HEIGHT }}
            className="mr-4 rounded-2xl overflow-hidden relative shadow-lg shadow-black/50"
        >
            <Image
                source={item.image}
                className="w-full h-full absolute"
                resizeMode="cover"
            />

            <LinearGradient
                colors={["transparent", "rgba(0,0,0,0.8)"]}
                style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: "80%",
                }}
            />

            <View className="absolute bottom-0 left-0 right-0 p-4">
                <Text
                    className="text-gray-200 text-sm font-medium mb-1"
                    numberOfLines={1}
                >
                    {item.subtitle}
                </Text>

                <Text
                    className="text-white text-2xl font-bold leading-7"
                    numberOfLines={2}
                >
                    {item.title}
                </Text>
            </View>
        </TouchableOpacity>
    );
}

const renderAlbumItem: ListRenderItem<AlbumData> = ({ item }) => (
    <AlbumItem item={item} />
);

export default function FeaturingToday() {
    return (
        <View className="bg-transparent pt-6">
            <Text className="text-white text-2xl font-bold mb-4 px-4 ">
                Nổi bật hôm nay
            </Text>

            <FlatList
                data={data}
                renderItem={renderAlbumItem}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                    paddingHorizontal: 16,
                    paddingBottom: 10,
                }}
                snapToInterval={CARD_WIDTH + 16}
                decelerationRate="fast"
            />
        </View>
    );
}
