import { playlistService } from "@/services/playlist/playlist.service";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";

interface PlaylistData {
    id: number;
    playlistId: string;
    title?: string;
    imageUrl?: string;
}

const playlistsData: PlaylistData[] = [
    { id: 1, playlistId: "5muSk2zfQ3LI70S64jbrX7" },
    { id: 2, playlistId: "6XFOsAdp88ptBCdqUMAfmP" },
    { id: 3, playlistId: "1WH6WVBwPBz35ZbWsgCpgr" },
    { id: 4, playlistId: "2rcMRS9fDOnuu5YUTXAcQZ" },
    { id: 5, playlistId: "0aiBKNSqiPnhtcw1QlXK5s" },
    { id: 6, playlistId: "2EoheVFjqIxgJMb8VnDRtZ" },
    { id: 7, playlistId: "7DgPQwzEoUVfQYBiMLER9Z" },
    { id: 8, playlistId: "3We3LenpVndqS3rUCP0MeY" },
    { id: 9, playlistId: "7EnIitpBIDp8hbqoaOWfQO" },
    { id: 10, playlistId: "7L6mdgEKVTpXlr4UCuG6dt" },
];

function PlaylistItem({ item }: { item: PlaylistData }) {
    const router = useRouter();

    const handlePress = () => {
        router.push({
            pathname: `/(tabs)/home/playlist/${item.id}` as any,
            params: {
                albumTitle: item.title,
                subtitle: "Playlists nổi bật",
                image: item.imageUrl,
                playlistId: item.playlistId,
            },
        });
    };

    return (
        <TouchableOpacity
            key={item.id}
            className="mr-6 w-40"
            activeOpacity={0.6}
            onPress={handlePress}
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
    );
}

export default function TopPlaylists() {
    const router = useRouter();
    const [playlists, setPlaylists] = useState<PlaylistData[]>(playlistsData);

    useEffect(() => {
        const fetchPlaylistInfo = async () => {
            const updated = await Promise.all(
                playlistsData.map(async (playlist) => {
                    const info = await playlistService.getPlaylistInfo(
                        playlist.playlistId,
                    );
                    return {
                        ...playlist,
                        title: info.name || "Unknown Playlist",
                        imageUrl: info.imageUrl || undefined,
                    };
                }),
            );
            setPlaylists(updated);
        };

        fetchPlaylistInfo();
    }, []);

    return (
        <View className="bg-transparent py-4 pl-2 pt-0">
            <View className="flex-row justify-between items-center mb-4 px-4">
                <Text className="text-gray-200 text-3xl">
                    Playlists nổi bật
                </Text>
                <TouchableOpacity
                    onPress={() => {
                        router.push({
                            pathname:
                                `/(tabs)/home/list/playlist-list-view` as any,
                            params: {
                                title: "Playlists nổi bật",
                                playlists: JSON.stringify(playlists),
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
                {playlists.slice(0, 6).map((item) => (
                    <PlaylistItem key={item.id} item={item} />
                ))}
            </ScrollView>
        </View>
    );
}
