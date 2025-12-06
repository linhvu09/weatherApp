import LyricsView from "@/components/player/LyricsView";
import { useLikedSongs } from "@/contexts/LikedSongsContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { trackService } from "@/services/track/track.service";
import { APP_EVENTS, appEvents } from "@/utils/events";
import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
    Dimensions,
    FlatList,
    Image,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { QueueItem } from "./queueItem";
import { RecommendedTrack } from "./recommendTrack";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};

const ALBUM_LYRICS_DATA = [
    { key: "album", type: "album" },
    { key: "lyrics", type: "lyrics" },
] as const;

export default function PlayerScreen() {
    const router = useRouter();
    const {
        currentTrack,
        isPlaying,
        position,
        duration,
        queue,
        shuffle,
        repeat,
        togglePlayPause,
        playNext,
        playPrevious,
        seekTo,
        toggleShuffle,
        toggleRepeat,
        removeFromQueue,
    } = usePlayer();

    const { isLiked, toggleLike } = useLikedSongs();
    const [showQueue, setShowQueue] = useState(false);
    const [currentPage, setCurrentPage] = useState(0);
    const flatListRef = useRef<FlatList>(null);
    const hasAddedToRecent = useRef(false);

    const artistNames = useMemo(
        () => currentTrack?.artists.map((a) => a.name).join(", ") || "",
        [currentTrack?.artists],
    );

    const nextTrackArtists = useMemo(
        () => queue[0]?.artists.map((a) => a.name).join(", ") || "",
        [queue],
    );

    // Reset flag khi track thay đổi
    useEffect(() => {
        if (!currentTrack) {
            router.back();
            return;
        }

        hasAddedToRecent.current = false;
    }, [currentTrack?.id, router]);

    // Thêm vào Recently Played và emit event
    useEffect(() => {
        if (!currentTrack || !isPlaying || hasAddedToRecent.current) return;

        const threshold = Math.min(30000, duration * 0.5); // 30s hoặc 50% bài hát

        if (position >= threshold) {
            hasAddedToRecent.current = true;

            // Thêm vào local storage
            trackService
                .addToRecentlyPlayed(currentTrack.id, {
                    name: currentTrack.name,
                    artists: currentTrack.artists.map((a) => a.name),
                    preview_url: currentTrack.preview_url || "",
                    album: currentTrack.album,
                })
                .then(() => {
                    console.log(
                        "Đã thêm vào Recently Played:",
                        currentTrack.name,
                    );

                    // Emit event để notify các màn hình khác
                    appEvents.emit(APP_EVENTS.RECENTLY_PLAYED_UPDATED);
                })
                .catch((error) => {
                    console.error("Error adding to recently played:", error);
                });
        }
    }, [currentTrack, isPlaying, position, duration]);

    if (!currentTrack) return null;

    if (showQueue) {
        return (
            <SafeAreaView className="flex-1 bg-black">
                <View className="px-4 py-3 border-b border-neutral-800">
                    <View className="flex-row items-center justify-between mb-4">
                        <TouchableOpacity onPress={() => setShowQueue(false)}>
                            <Ionicons
                                name="chevron-down"
                                size={28}
                                color="white"
                            />
                        </TouchableOpacity>
                        <Text className="text-white/60 text-xs uppercase">
                            Đang phát từ playlist
                        </Text>
                        <TouchableOpacity>
                            <Ionicons
                                name="ellipsis-horizontal"
                                size={24}
                                color="white"
                            />
                        </TouchableOpacity>
                    </View>

                    <Text className="text-white/60 text-sm mb-1">
                        Đang phát:
                    </Text>
                    <Text className="text-white text-base font-semibold">
                        &quot;{currentTrack.name}&quot; - {artistNames}
                    </Text>
                </View>

                <View className="flex-1">
                    <Text className="text-white text-xl font-bold px-4 py-4">
                        Trong hàng đợi
                    </Text>

                    <FlatList
                        data={queue}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <QueueItem item={item} onRemove={removeFromQueue} />
                        )}
                        ListEmptyComponent={
                            <View className="items-center py-12">
                                <Text className="text-gray-500">
                                    Hàng đợi trống
                                </Text>
                            </View>
                        }
                    />

                    <View className="px-4 py-4 border-t border-neutral-800">
                        <View className="flex-row items-center justify-between mb-4">
                            <Text className="text-white text-lg font-bold">
                                Đề xuất tự động
                            </Text>
                            <View className="flex-row items-center">
                                <Text className="text-white/60 text-sm mr-2">
                                    Bật
                                </Text>
                                <View className="w-12 h-6 bg-[#1DB954] rounded-full p-1">
                                    <View className="w-4 h-4 bg-white rounded-full ml-auto" />
                                </View>
                            </View>
                        </View>
                        {[1, 2, 3].map((i) => (
                            <RecommendedTrack key={i} index={i} />
                        ))}
                    </View>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-black">
            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                <View className="flex-row items-center justify-between px-4 py-3">
                    <TouchableOpacity onPress={() => router.back()}>
                        <Ionicons name="chevron-down" size={28} color="white" />
                    </TouchableOpacity>
                    <View className="flex-1 items-center">
                        <Text className="text-white/60 text-xs uppercase">
                            Đang phát từ playlist
                        </Text>
                        <Text className="text-white text-sm font-semibold">
                            Yêu thích
                        </Text>
                    </View>
                    <TouchableOpacity>
                        <Ionicons
                            name="ellipsis-horizontal"
                            size={24}
                            color="white"
                        />
                    </TouchableOpacity>
                </View>

                <View className="items-center mt-8">
                    <View className="w-full aspect-square overflow-hidden">
                        <FlatList
                            ref={flatListRef}
                            data={ALBUM_LYRICS_DATA}
                            horizontal
                            pagingEnabled
                            snapToInterval={SCREEN_WIDTH}
                            decelerationRate="fast"
                            snapToAlignment="center"
                            showsHorizontalScrollIndicator={false}
                            onMomentumScrollEnd={(event) => {
                                const pageIndex = Math.round(
                                    event.nativeEvent.contentOffset.x /
                                        SCREEN_WIDTH,
                                );
                                setCurrentPage(pageIndex);
                            }}
                            renderItem={({ item }) => {
                                if (item.type === "album") {
                                    return (
                                        <View
                                            style={{ width: SCREEN_WIDTH }}
                                            className="items-center px-6"
                                        >
                                            <View className="w-full aspect-square rounded-lg overflow-hidden shadow-2xl">
                                                <Image
                                                    source={{
                                                        uri: currentTrack.album
                                                            .images[0]?.url,
                                                    }}
                                                    className="w-full h-full"
                                                    resizeMode="cover"
                                                />
                                            </View>
                                        </View>
                                    );
                                }
                                return (
                                    <View
                                        style={{ width: SCREEN_WIDTH }}
                                        className="px-6"
                                    >
                                        <View className="w-full aspect-square rounded-lg bg-neutral-900 overflow-hidden">
                                            <LyricsView
                                                lyrics={
                                                    currentTrack.lyrics || []
                                                }
                                                currentPosition={position}
                                            />
                                        </View>
                                    </View>
                                );
                            }}
                        />
                    </View>

                    <View className="flex-row items-center justify-center mt-4 gap-2">
                        <View
                            className={`w-2 h-2 rounded-full ${currentPage === 0 ? "bg-white" : "bg-white/30"}`}
                        />
                        <View
                            className={`w-2 h-2 rounded-full ${currentPage === 1 ? "bg-white" : "bg-white/30"}`}
                        />
                    </View>
                </View>

                <TouchableOpacity className="flex-row items-center justify-center py-4 mx-6 mt-6 mb-2">
                    <Ionicons
                        name="wifi-outline"
                        size={16}
                        color="white"
                        className="mr-2"
                    />
                    <Text className="text-white text-xs font-semibold">
                        Kết nối với thiết bị
                    </Text>
                </TouchableOpacity>

                <View className="px-6 mb-4">
                    <View className="flex-row items-start justify-between mb-6">
                        <View className="flex-1 mr-4">
                            <Text className="text-white text-2xl font-bold mb-1">
                                {currentTrack.name}
                            </Text>
                            <Text className="text-white/70 text-base">
                                {artistNames}
                            </Text>
                        </View>

                        <View className="flex-row items-center gap-6">
                            <TouchableOpacity
                                onPress={() => toggleLike(currentTrack)}
                                className="items-center justify-center"
                            >
                                <Ionicons
                                    name={
                                        isLiked(currentTrack.id)
                                            ? "heart"
                                            : "heart-outline"
                                    }
                                    size={28}
                                    color={
                                        isLiked(currentTrack.id)
                                            ? "#EF4444"
                                            : "white"
                                    }
                                />
                            </TouchableOpacity>

                            <TouchableOpacity className="items-center justify-center">
                                <Ionicons
                                    name="download-outline"
                                    size={28}
                                    color="white"
                                />
                            </TouchableOpacity>

                            <TouchableOpacity className="items-center justify-center">
                                <Ionicons
                                    name="share-outline"
                                    size={28}
                                    color="white"
                                />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                <View className="px-6 mb-2">
                    <Slider
                        value={position}
                        minimumValue={0}
                        maximumValue={duration}
                        onSlidingComplete={seekTo}
                        minimumTrackTintColor="white"
                        maximumTrackTintColor="#404040"
                        thumbTintColor="white"
                    />
                    <View className="flex-row justify-between">
                        <Text className="text-white/60 text-xs">
                            {formatTime(position)}
                        </Text>
                        <Text className="text-white/60 text-xs">
                            {formatTime(duration)}
                        </Text>
                    </View>
                </View>

                <View className="px-8 mb-6">
                    <View className="flex-row items-center justify-between">
                        <TouchableOpacity
                            onPress={toggleShuffle}
                            className="items-center justify-center w-10 h-10"
                        >
                            <Ionicons
                                name="shuffle"
                                size={24}
                                color={shuffle ? "#1DB954" : "#B3B3B3"}
                            />
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={playPrevious}
                            className="items-center justify-center w-12 h-12"
                        >
                            <Ionicons
                                name="play-skip-back"
                                size={34}
                                color="white"
                            />
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={togglePlayPause}
                            className="w-16 h-16 rounded-full bg-white items-center justify-center"
                        >
                            <Ionicons
                                name={isPlaying ? "pause" : "play"}
                                size={36}
                                color="black"
                                style={{ marginLeft: isPlaying ? 0 : 3 }}
                            />
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={playNext}
                            className="items-center justify-center w-12 h-12"
                        >
                            <Ionicons
                                name="play-skip-forward"
                                size={34}
                                color="white"
                            />
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={toggleRepeat}
                            className="items-center justify-center w-10 h-10"
                        >
                            <Ionicons
                                name={
                                    repeat === "track"
                                        ? "repeat-outline"
                                        : "repeat"
                                }
                                size={24}
                                color={repeat !== "off" ? "#1DB954" : "#B3B3B3"}
                            />
                        </TouchableOpacity>
                    </View>
                </View>

                <View className="px-6 mb-8">
                    <View className="flex-row items-center justify-between mb-3">
                        <Text className="text-white text-base font-semibold">
                            Tiếp theo
                        </Text>
                        <TouchableOpacity onPress={() => setShowQueue(true)}>
                            <View className="flex-row items-center">
                                <Text className="text-white/70 text-sm mr-1">
                                    Hàng đợi
                                </Text>
                                <Ionicons
                                    name="chevron-forward"
                                    size={16}
                                    color="#B3B3B3"
                                />
                            </View>
                        </TouchableOpacity>
                    </View>

                    {queue.length > 0 ? (
                        <View className="flex-row items-center bg-neutral-900 rounded-lg p-2">
                            <Image
                                source={{ uri: queue[0].album.images[0]?.url }}
                                className="w-12 h-12 rounded mr-3"
                            />
                            <View className="flex-1">
                                <Text
                                    className="text-white font-semibold"
                                    numberOfLines={1}
                                >
                                    {queue[0].name}
                                </Text>
                                <Text
                                    className="text-gray-400 text-sm"
                                    numberOfLines={1}
                                >
                                    {nextTrackArtists}
                                </Text>
                            </View>
                        </View>
                    ) : (
                        <Text className="text-gray-500 text-sm">
                            Không có bài hát trong hàng đợi
                        </Text>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
