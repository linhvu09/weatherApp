import type { ArtistPlaylistData } from "@/services/following/artist-playlists.service";
import { artistPlaylistsService } from "@/services/following/artist-playlists.service";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Dimensions,
    Image,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const screenWidth = Dimensions.get("window").width;
const itemSize = (screenWidth - 4 * 16) / 2.8;

const ArtistCard = ({
    item,
    router,
}: {
    item: ArtistPlaylistData;
    router: any;
}) => {
    return (
        <TouchableOpacity
            key={item.id}
            style={{ width: itemSize }}
            className="mr-5 items-start"
            activeOpacity={0.8}
            onPress={() =>
                router.push({
                    pathname: `/(tabs)/home/playlist/${item.id}` as any,
                    params: {
                        albumTitle: item.title,
                        subtitle: `Từ ca sĩ bạn theo dõi • ${item.artistName}`,
                        image: item.imageUrl,
                        playlistId: item.playlistId,
                    },
                })
            }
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

            <Text
                className="text-gray-500 text-xs font-medium mt-1"
                numberOfLines={1}
            >
                Playlist • {item.artistName}
            </Text>
        </TouchableOpacity>
    );
};

export default function ArtistsYouFollow() {
    const router = useRouter();
    const [playlists, setPlaylists] = useState<ArtistPlaylistData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPlaylists();

        const unsubscribe = artistPlaylistsService.addChangeListener(() => {
            loadPlaylists();
        });

        return () => {
            unsubscribe();
        };
    }, []);

    const loadPlaylists = async () => {
        try {
            setLoading(true);
            const artistPlaylists =
                await artistPlaylistsService.getAllArtistPlaylists();
            setPlaylists(artistPlaylists);
        } catch (error) {
            console.error("Error loading playlists:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSeeAllPress = () => {
        const playlistsWithSubtitle = playlists.map((p) => ({
            ...p,
            subtitle: `Playlist • ${p.artistName}`,
            artistName: p.artistName,
        }));

        router.push({
            pathname: `/(tabs)/home/list/playlist-list-view` as any,
            params: {
                title: "Từ ca sĩ bạn theo dõi",
                playlists: JSON.stringify(playlistsWithSubtitle),
            },
        });
    };

    if (!loading && playlists.length === 0) {
        return (
            <View className="bg-transparent pt-2 pl-2">
                <View className="flex-row justify-between items-center mb-4 px-4">
                    <Text
                        className="text-white"
                        style={{ fontSize: 24, fontWeight: "bold" }}
                    >
                        Từ ca sĩ bạn theo dõi
                    </Text>
                </View>

                <View
                    className="rounded-xl p-6 items-center justify-center"
                    style={{ minHeight: 150 }}
                >
                    <Ionicons
                        name="person-outline"
                        size={48}
                        color="rgb(156 163 175)"
                    />
                    <Text className="text-gray-400 text-base mt-4 text-center">
                        Bạn chưa follow ca sĩ nào
                    </Text>
                    <Text className="text-gray-500 text-sm mt-2 text-center">
                        Follow ca sĩ để xem playlist của họ tại đây
                    </Text>
                </View>
            </View>
        );
    }

    return (
        <View className="bg-transparent pt-2 pl-2">
            <View className="flex-row justify-between items-center mb-4 px-4">
                <Text
                    className="text-white"
                    style={{ fontSize: 24, fontWeight: "bold" }}
                >
                    Từ ca sĩ bạn theo dõi
                </Text>

                <TouchableOpacity
                    onPress={handleSeeAllPress}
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

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 16 }}
            >
                {playlists.slice(0, 6).map((item) => (
                    <ArtistCard key={item.id} item={item} router={router} />
                ))}
            </ScrollView>
        </View>
    );
}
