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
    { id: 1, playlistId: "34NbomaTu7YuOYnky8nLXL" },
    { id: 2, playlistId: "1qgbMrFY4ZvLMvmftJnJTU" },
    { id: 3, playlistId: "6tmkhpJvdUQtYAw6xsyJ3O" },
    { id: 4, playlistId: "34NbomaTu7YuOYnky8nLXL" },
    { id: 5, playlistId: "34NbomaTu7YuOYnky8nLXL" },
    { id: 6, playlistId: "34NbomaTu7YuOYnky8nLXL" },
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
        <View className="bg-transparent py-4 pl-2 pt-7">
            <View className="flex-row justify-between items-center mb-4 px-4">
                <Text className="text-gray-200 text-3xl">
                    From Artists You Follow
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
                        See more
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingLeft: 16 }}
            >
                {artists.map((item) => (
                    <TouchableOpacity
                        key={item.id}
                        className="mr-3 w-40"
                        activeOpacity={0.6}
                        onPress={() =>
                            router.push({
                                pathname:
                                    `/(tabs)/home/playlist/${item.id}` as any,
                                params: {
                                    albumTitle: item.title,
                                    subtitle: "From Artists You Follow",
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
