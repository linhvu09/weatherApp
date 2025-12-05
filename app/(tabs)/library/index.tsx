// app/(tabs)/library/index.tsx
import { LibraryCard } from "@/components/library/library-card";
import { LibraryHeader } from "@/components/library/library-header";
import { RecentlyPlayedItem } from "@/components/library/recently-played-item";
import { useLikedSongs } from "@/contexts/LikedSongsContext";
import type { Song } from "@/types/library";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import { followingService } from "@/services/following";

export default function LibraryScreen() {
    const [followingCount, setFollowingCount] = useState(0);
    const { likedSongs } = useLikedSongs();

    // Load số lượng nghệ sĩ đã theo dõi
    const loadFollowingCount = async () => {
        try {
            const artists = await followingService.getFollowingArtists();
            setFollowingCount(artists.length);
        } catch (error) {
            console.error("Error loading following count:", error);
        }
    };

    useEffect(() => {
        loadFollowingCount();
    }, []);

    // Reload khi focus vào trang
    useFocusEffect(
        useCallback(() => {
            loadFollowingCount();
        }, []),
    );

    const LIBRARY_CATEGORIES = [
        {
            id: "1",
            title: "Bài hát đã thích",
            count: likedSongs.length,
            icon: "heart.fill",
            route: "/library/liked-songs",
            unit: "bài hát",
        },
        {
            id: "2",
            title: "Đã tải xuống",
            count: 210,
            icon: "arrow.down.circle.fill",
            route: "/library/downloads",
            unit: "bài hát",
        },
        {
            id: "3",
            title: "Danh sách phát",
            count: 12,
            icon: "music.note.list",
            route: "/library/playlists",
            unit: "danh sách",
        },
        {
            id: "4",
            title: "Nghệ sĩ",
            count: followingCount,
            icon: "person.fill",
            route: "/library/artists",
            unit: "nghệ sĩ",
        },
    ];

    return (
        <SafeAreaView className="flex-1 bg-[#080808]" edges={["top"]}>
            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                <LibraryHeader />

                <View className="px-4 mb-6">
                    <View className="flex-row mb-3">
                        <LibraryCard {...LIBRARY_CATEGORIES[0]} />
                        <LibraryCard {...LIBRARY_CATEGORIES[1]} />
                    </View>
                    <View className="flex-row">
                        <LibraryCard {...LIBRARY_CATEGORIES[2]} />
                        <LibraryCard {...LIBRARY_CATEGORIES[3]} />
                    </View>
                </View>

                <View className="mb-6">
                    <View className="flex-row justify-between items-center px-5 mb-3">
                        <Text className="text-white text-xl font-bold">
                            Đã nghe gần đây
                        </Text>
                        <TouchableOpacity>
                            <Text className="text-gray-400 text-sm font-medium">
                                Xem thêm
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {RECENTLY_PLAYED.map((song) => (
                        <RecentlyPlayedItem
                            key={song.id}
                            song={song}
                            onPress={() => console.log("Phát:", song.title)}
                            onMorePress={() => console.log("Thêm:", song.title)}
                        />
                    ))}
                </View>

                <View className="h-24" />
            </ScrollView>
        </SafeAreaView>
    );
}

const RECENTLY_PLAYED: Song[] = [
    {
        id: "1",
        title: "Inside Out",
        artist: "The Chainsmokers, Charlee",
        coverUrl: "https://picsum.photos/200/200?random=1",
        duration: 180,
    },
    {
        id: "2",
        title: "Young",
        artist: "The Chainsmokers",
        coverUrl: "https://picsum.photos/200/200?random=2",
        duration: 200,
    },
    {
        id: "3",
        title: "Beach House",
        artist: "The Chainsmokers - Sick",
        coverUrl: "https://picsum.photos/200/200?random=3",
        duration: 190,
    },
    {
        id: "4",
        title: "Kills You Slowly",
        artist: "The Chainsmokers - World",
        coverUrl: "https://picsum.photos/200/200?random=4",
        duration: 210,
    },
];
