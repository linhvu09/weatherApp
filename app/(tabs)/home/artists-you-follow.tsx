import { playlistService } from "@/services/playlist/playlist.service";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";

interface ArtistItemData {
    id: number;
    playlistId: string;
    title?: string;
    imageUrl?: string;
}

const artistsData: ArtistItemData[] = [
    { id: 1, playlistId: "16RUYaLU2mDO0jmbDeG5VY" },
    { id: 2, playlistId: "1qgbMrFY4ZvLMvmftJnJTU" },
    { id: 3, playlistId: "6tmkhpJvdUQtYAw6xsyJ3O" },
    { id: 4, playlistId: "7erVHWwv6kxb2iI8avkpHN" },
    { id: 5, playlistId: "2vRAVVZPHYkhLi6emhLGr4" },
    { id: 6, playlistId: "1uRKAJbQgaCTjErxUlQsTz" },
    { id: 7, playlistId: "3qK2rMseClthZl1jCNPZFY" },
    { id: 8, playlistId: "7DLfa099tFZVABgkPHPk9B" },
];

export default function ArtistsYouFollow() {
    const router = useRouter();
    const [artists, setArtists] = useState<ArtistItemData[]>(artistsData);

    useEffect(() => {
        const fetchPlaylistInfo = async () => {
            const updated = await Promise.all(
                artistsData.map(async (artist) => {
                    const info = await playlistService.getPlaylistInfo(
                        artist.playlistId,
                    );
                    return {
                        ...artist,
                        title: info.name || "Unknown Playlist",
                        imageUrl: info.imageUrl || undefined,
                    };
                }),
            );
            setArtists(updated);
        };

        fetchPlaylistInfo();
    }, []);

    return (
        <View className="bg-transparent py-4 pl-2 pt-0">
            <View className="flex-row justify-between items-center mb-4 px-4">
                <Text className="text-gray-200 text-3xl">
                    Từ ca sĩ bạn theo dõi
                </Text>
                <TouchableOpacity
                    onPress={() => {
                        router.push({
                            pathname:
                                `/(tabs)/home/list/playlist-list-view` as any,
                            params: {
                                title: "Từ ca sĩ bạn theo dõi",
                                playlists: JSON.stringify(artists),
                            },
                        });
                    }}
                >
                    <Text className="text-gray-400 text-base font-semibold">
                        Xem tất cả
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingLeft: 16 }}
            >
                {artists.slice(0, 6).map((item) => (
                    <TouchableOpacity
                        key={item.id}
                        className="mr-6 w-40"
                        activeOpacity={0.6}
                        onPress={() =>
                            router.push({
                                pathname:
                                    `/(tabs)/home/playlist/${item.id}` as any,
                                params: {
                                    albumTitle: item.title,
                                    subtitle: "Từ ca sĩ bạn theo dõi",
                                    image: item.imageUrl,
                                    playlistId: item.playlistId,
                                },
                            })
                        }
                    >
                        <View className="w-full aspect-square rounded-lg overflow-hidden mb-2">
                            {item.imageUrl ? (
                                <Image
                                    source={{ uri: item.imageUrl }}
                                    className="w-full h-full"
                                    resizeMode="cover"
                                />
                            ) : (
                                <View className="w-full h-full bg-gray-700" />
                            )}
                        </View>
                        <Text className="text-white text-sm" numberOfLines={2}>
                            {item.title}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
}
