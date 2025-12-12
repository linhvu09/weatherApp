import {
    APIBasedPlaylistInfo,
    APIBasedSong,
    RecommendedPlaylistCard,
} from "@/components/home/recommended-songs/RecommendedPlaylistCard";
import React from "react";
import { ScrollView, View } from "react-native";

interface HorizontalPlaylistListProps {
    data: APIBasedPlaylistInfo[];
    category: string;
    onSongMenuPress: (song: APIBasedSong) => void;
    onFollowToggle: (
        playlistId: string,
        playlistData: { name: string; imageUrl: string },
    ) => void;
    onPlaylistMenuPress: (playlistId: string) => void;
    followedPlaylists: Set<string>;
}

export const HorizontalPlaylistList = React.memo(
    function HorizontalPlaylistList({
        data,
        category,
        onSongMenuPress,
        onFollowToggle,
        onPlaylistMenuPress,
        followedPlaylists,
    }: HorizontalPlaylistListProps) {
        return (
            <View className="mb-6">
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    className="px-4"
                >
                    {data.map((item) => (
                        <RecommendedPlaylistCard
                            key={item.playlistId}
                            playlistData={item}
                            category={category}
                            onSongMenuPress={onSongMenuPress}
                            onFollowToggle={onFollowToggle}
                            onPlaylistMenuPress={onPlaylistMenuPress}
                            isFollowing={followedPlaylists.has(item.playlistId)}
                        />
                    ))}
                </ScrollView>
            </View>
        );
    },
);
