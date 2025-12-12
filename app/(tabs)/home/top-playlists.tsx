import { PlaylistGridCard } from "@/components/home/shared-playlists/PlaylistGridCard";
import { playlistService } from "@/services/playlist/playlist.service";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Dimensions,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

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

const screenWidth = Dimensions.get("window").width;
const itemSize = (screenWidth - 4 * 16) / 2.8;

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

    const handleSeeAllPress = () => {
        const playlistsWithSubtitle = playlists.map((p) => ({
            ...p,
            subtitle: "Playlist",
        }));

        router.push({
            pathname: `/(tabs)/home/list/playlist-list-view` as any,
            params: {
                title: "Danh sách phát nổi bật",
                playlists: JSON.stringify(playlistsWithSubtitle),
            },
        });
    };

    return (
        <View className="bg-transparent pt-6 pl-2">
            <View className="flex-row justify-between items-center mb-4 px-4">
                <Text
                    className="text-white"
                    style={{ fontSize: 24, fontWeight: "bold" }}
                >
                    Danh sách phát nổi bật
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
                    <PlaylistGridCard
                        key={item.id}
                        item={{
                            id: item.id,
                            title: item.title || "Unknown Playlist",
                            subtitle: "Playlist",
                            imageUrl: item.imageUrl,
                            playlistId: item.playlistId,
                        }}
                        itemSize={itemSize}
                        onPress={(playlistItem) =>
                            router.push({
                                pathname:
                                    `/(tabs)/home/playlist/${playlistItem.id}` as any,
                                params: {
                                    albumTitle: playlistItem.title,
                                    subtitle: "Playlists nổi bật",
                                    image: playlistItem.imageUrl,
                                    playlistId: playlistItem.playlistId,
                                },
                            })
                        }
                    />
                ))}
            </ScrollView>
        </View>
    );
}
