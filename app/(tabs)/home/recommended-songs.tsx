import { recommendedPlaylistIdsByCategory } from "@/data/recommendedPlaylistIds";
import { playlistService } from "@/services/playlist/playlist.service";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Heart, MoreVertical, Play } from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Image,
    ImageSourcePropType,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

interface APIBasedSong {
    id: string;
    title: string;
    artistName: string;
    imageUrl: string | null;
    duration: number;
}

interface APIBasedPlaylistInfo {
    playlistId: string;
    title: string | null;
    imageUrl: string | null;
    songCount: number;
    tracks: APIBasedSong[];
}

interface RecommendedSongsProps {
    category: string;
}

interface SongItemProps {
    title: string;
    artist: string;
    imageSource: { uri: string } | ImageSourcePropType;
    onPress?: () => void;
}

const SCREEN_WIDTH = Dimensions.get("window").width;

/* ---------------------------------------------------
   SONG ITEM — giữ nguyên logic
--------------------------------------------------- */
const SongItem = React.memo(function SongItem({
    title,
    artist,
    imageSource,
    onPress,
}: SongItemProps) {
    return (
        <TouchableOpacity
            className="flex-row items-center py-1 h-16"
            onPress={onPress}
            activeOpacity={0.2}
        >
            <View className="flex-row items-center flex-1">
                <Image
                    source={imageSource}
                    className="w-11 h-11 rounded-sm mr-4"
                    resizeMode="cover"
                />
                <View className="flex-1">
                    <Text
                        className="text-white text-base font-medium"
                        numberOfLines={1}
                    >
                        {title}
                    </Text>
                    <Text className="text-gray-400 text-sm" numberOfLines={1}>
                        {artist}
                    </Text>
                </View>
            </View>

            <TouchableOpacity className="p-2 ml-2">
                <MoreVertical size={20} color="#9ca3af" />
            </TouchableOpacity>
        </TouchableOpacity>
    );
});

/* ---------------------------------------------------
   PLAYLIST CARD — tối ưu render
--------------------------------------------------- */
const PlaylistCard = React.memo(function PlaylistCard({
    playlistData,
    category,
}: {
    playlistData: APIBasedPlaylistInfo;
    category: string;
}) {
    const router = useRouter();

    const handleSeeAll = useCallback(() => {
        router.push({
            pathname: `/(tabs)/home/playlist/${playlistData.playlistId}` as any,
            params: {
                albumTitle: playlistData.title,
                subtitle: category,
                image: playlistData.imageUrl,
                playlistId: playlistData.playlistId,
            },
        });
    }, [playlistData, category]);

    const tracksToShow = useMemo(
        () => playlistData.tracks.slice(0, 4),
        [playlistData],
    );
    const placeholderCount = 4 - tracksToShow.length;

    const playlistImage = useMemo(
        () => ({
            uri: playlistData.imageUrl || "https://via.placeholder.com/400",
        }),
        [playlistData.imageUrl],
    );

    return (
        <LinearGradient
            colors={["#1f1f1f", "#1b1b1b", "#000000"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={{
                width: SCREEN_WIDTH * 0.75,
                borderRadius: 16,
                padding: 16,
                marginRight: 16,
            }}
        >
            <View className="flex-col justify-between">
                {/* HEADER */}
                <View className="flex-row items-start justify-between mb-5">
                    <Image
                        source={playlistImage}
                        className="w-32 h-32 rounded-lg mr-4"
                        resizeMode="cover"
                    />

                    <View className="flex-1 h-32 justify-between">
                        <Text
                            className="text-white text-[20px] font-bold leading-7"
                            numberOfLines={2}
                        >
                            {playlistData.title || "Loading..."}
                        </Text>

                        <View className="flex-row items-center justify-between mt-2">
                            <View>
                                <Text className="text-gray-400 text-sm mb-2">
                                    {playlistData.songCount} bài hát
                                </Text>

                                <View className="flex-row items-center">
                                    <TouchableOpacity className="p-2">
                                        <Heart size={20} color="#9ca3af" />
                                    </TouchableOpacity>

                                    <TouchableOpacity className="p-2 ml-1">
                                        <MoreVertical
                                            size={20}
                                            color="#9ca3af"
                                        />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <TouchableOpacity className="bg-[#1DB954] rounded-full p-3 shadow shadow-black/50">
                                <Play size={22} color="white" fill="white" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* LIST SONGS */}
                <View className="mt-1">
                    {tracksToShow.map((song) => (
                        <SongItem
                            key={song.id}
                            title={song.title}
                            artist={song.artistName}
                            imageSource={{
                                uri:
                                    song.imageUrl ||
                                    "https://via.placeholder.com/100",
                            }}
                        />
                    ))}

                    {Array.from({ length: placeholderCount }).map((_, idx) => (
                        <View key={idx} className="h-16" />
                    ))}
                </View>

                {/* BUTTON */}
                <TouchableOpacity
                    className="mt-5 self-end bg-white px-5 py-2 rounded-full"
                    onPress={handleSeeAll}
                >
                    <Text className="text-black font-semibold">Xem tất cả</Text>
                </TouchableOpacity>
            </View>
        </LinearGradient>
    );
});

/* ---------------------------------------------------
   HORIZONTAL LIST
--------------------------------------------------- */
const HorizontalPlaylistList = React.memo(function HorizontalPlaylistList({
    data,
    category,
}: {
    data: APIBasedPlaylistInfo[];
    category: string;
}) {
    return (
        <View className="mb-6">
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="px-4"
            >
                {data.map((item) => (
                    <PlaylistCard
                        key={item.playlistId}
                        playlistData={item}
                        category={category}
                    />
                ))}
            </ScrollView>
        </View>
    );
});

/* ---------------------------------------------------
   MAIN SCREEN
--------------------------------------------------- */
export default function RecommendedSongs({ category }: RecommendedSongsProps) {
    const [playlists, setPlaylists] = useState<APIBasedPlaylistInfo[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const playlistIds = recommendedPlaylistIdsByCategory[category] || [];

        const fetchPlaylists = async () => {
            if (playlistIds.length === 0) {
                setLoading(false);
                return;
            }

            const results = await Promise.all(
                playlistIds.map(async (playlistId) => {
                    try {
                        const { tracks, total } =
                            await playlistService.getPlaylistTracksWithTotal(
                                playlistId,
                                4,
                            );

                        const info =
                            await playlistService.getPlaylistInfo(playlistId);

                        return {
                            playlistId,
                            title: info.name,
                            imageUrl: info.imageUrl,
                            songCount: total,
                            tracks: tracks.map((track) => ({
                                id: track.id,
                                title: track.title,
                                artistName: track.artistName,
                                imageUrl: track.imageUrl,
                                duration: track.duration,
                            })),
                        } as APIBasedPlaylistInfo;
                    } catch (err) {
                        console.error(
                            "Error fetching playlist:",
                            playlistId,
                            err,
                        );
                        return null;
                    }
                }),
            );

            const valid = results.filter(
                (p): p is APIBasedPlaylistInfo =>
                    p !== null && p.title !== null,
            );

            setPlaylists(valid);
            setLoading(false);
        };

        fetchPlaylists();
    }, [category]);

    if (loading) {
        return (
            <View
                className="flex-1 justify-center items-center"
                style={{ paddingTop: 50 }}
            >
                <ActivityIndicator size="large" color="#1DB954" />
                <Text className="text-gray-400 text-lg px-4 mt-3">
                    Đang tải danh sách phát ...
                </Text>
            </View>
        );
    }

    return (
        <ScrollView className="flex-1 pt-6 pl-2">
            <Text className="text-3xl text-gray-200 mb-6 px-4">
                Gợi ý cho bạn
            </Text>

            <HorizontalPlaylistList data={playlists} category={category} />
        </ScrollView>
    );
}
