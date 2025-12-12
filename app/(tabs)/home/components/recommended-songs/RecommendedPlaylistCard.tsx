import SongItem from "@/components/song/songItem";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Heart, MoreVertical, Play } from "lucide-react-native";
import React, { useCallback, useMemo } from "react";
import { Dimensions, Image, Text, TouchableOpacity, View } from "react-native";

export interface APIBasedSong {
    id: string;
    title: string;
    artistName: string;
    imageUrl: string | null;
    duration: number;
}

export interface APIBasedPlaylistInfo {
    playlistId: string;
    title: string | null;
    imageUrl: string | null;
    songCount: number;
    tracks: APIBasedSong[];
}

interface RecommendedPlaylistCardProps {
    playlistData: APIBasedPlaylistInfo;
    category: string;
    onSongMenuPress: (song: APIBasedSong) => void;
    onFollowToggle: (
        playlistId: string,
        playlistData: { name: string; imageUrl: string },
    ) => void;
    onPlaylistMenuPress: (playlistId: string) => void;
    isFollowing: boolean;
}

const SCREEN_WIDTH = Dimensions.get("window").width;

export const RecommendedPlaylistCard = React.memo(
    function RecommendedPlaylistCard({
        playlistData,
        category,
        onSongMenuPress,
        onFollowToggle,
        onPlaylistMenuPress,
        isFollowing,
    }: RecommendedPlaylistCardProps) {
        const router = useRouter();

        const handleSeeAll = useCallback(() => {
            router.push({
                pathname:
                    `/(tabs)/home/playlist/${playlistData.playlistId}` as any,
                params: {
                    albumTitle: playlistData.title,
                    subtitle: category,
                    image: playlistData.imageUrl,
                    playlistId: playlistData.playlistId,
                },
            });
        }, [router, playlistData, category]);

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
                                        <TouchableOpacity
                                            className="p-2"
                                            onPress={() =>
                                                onFollowToggle(
                                                    playlistData.playlistId,
                                                    {
                                                        name:
                                                            playlistData.title ||
                                                            "",
                                                        imageUrl:
                                                            playlistData.imageUrl ||
                                                            "",
                                                    },
                                                )
                                            }
                                        >
                                            <Heart
                                                size={20}
                                                color={
                                                    isFollowing
                                                        ? "#1DB954"
                                                        : "#9ca3af"
                                                }
                                                fill={
                                                    isFollowing
                                                        ? "#1DB954"
                                                        : "transparent"
                                                }
                                            />
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            className="p-2 ml-1"
                                            onPress={() =>
                                                onPlaylistMenuPress(
                                                    playlistData.playlistId,
                                                )
                                            }
                                        >
                                            <MoreVertical
                                                size={20}
                                                color="#9ca3af"
                                            />
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                <TouchableOpacity className="bg-[#1DB954] rounded-full p-3 shadow shadow-black/50">
                                    <Play
                                        size={22}
                                        color="white"
                                        fill="white"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>

                    <View className="-mx-7">
                        {tracksToShow.map((song) => (
                            <SongItem
                                key={song.id}
                                item={{
                                    id: song.id,
                                    title: song.title,
                                    artistName: song.artistName,
                                    imageUrl:
                                        song.imageUrl ||
                                        "https://via.placeholder.com/100",
                                    duration: song.duration,
                                }}
                                onMenuPress={() => onSongMenuPress(song)}
                            />
                        ))}

                        {Array.from({ length: placeholderCount }).map(
                            (_, idx) => (
                                <View key={idx} className="h-16" />
                            ),
                        )}
                    </View>

                    <TouchableOpacity
                        className="mt-5 self-end bg-white px-5 py-2 rounded-full"
                        onPress={handleSeeAll}
                    >
                        <Text className="text-black font-semibold">
                            Xem tất cả
                        </Text>
                    </TouchableOpacity>
                </View>
            </LinearGradient>
        );
    },
);
