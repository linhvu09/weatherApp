import { Ionicons } from "@expo/vector-icons";
import { Image, Text, TouchableOpacity, View } from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";

interface SongItemProps {
    item: any;
    onPress?: () => void;
    onMenuPress?: () => void;
    isPlaying?: boolean;
    isCurrentTrack?: boolean;
}

const SongItem = ({
    item,
    onPress,
    onMenuPress,
    isPlaying = false,
    isCurrentTrack = false,
}: SongItemProps) => {
    const scale = useSharedValue(1);

    const handleTrackPress = () => {
        scale.value = withTiming(0.98, { duration: 100 }, () => {
            scale.value = withTiming(1, { duration: 100 });
        });

        if (onPress) {
            onPress();
        }
    };

    const handleMenuPress = () => {
        if (onMenuPress) {
            onMenuPress();
        }
    };

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ scale: scale.value }],
        };
    });

    // const handleSongPress = async (song: Song) => {
    //     try {
    //         const trackData = await trackService.getTrackById(song.id);

    //         const track = {
    //             id: trackData._id || trackData.id || song.id,
    //             name: trackData.name || song.title,
    //             artists:
    //                 trackData.artists && Array.isArray(trackData.artists)
    //                     ? trackData.artists.map(
    //                           (name: string, idx: number) => ({
    //                               id:
    //                                   trackData.artist_ids?.[idx] ||
    //                                   `artist-${idx}`,
    //                               name: name,
    //                           }),
    //                       )
    //                     : [{ id: "1", name: song.artist }],
    //             album: {
    //                 id: trackData.album_id || "1",
    //                 name: trackData.album || song.title,
    //                 images: [
    //                     {
    //                         url: song.coverUrl,
    //                         height: 640,
    //                         width: 640,
    //                     },
    //                 ],
    //             },
    //             duration_ms: song.duration,
    //             preview_url: trackData.preview_url || undefined,
    //             uri: `spotify:track:${trackData._id || trackData.id || song.id}`,
    //         };

    //         if (!track.preview_url) {
    //             Alert.alert(
    //                 "Thông báo",
    //                 "Bài hát này không có preview nên không thể phát",
    //             );
    //             return;
    //         }

    //         playTrack(track);

    //         setTimeout(() => {
    //             router.push(`/player/${song.id}`);
    //         }, 100);
    //     } catch (error: any) {
    //         console.error("Message:", error.message);
    //         Alert.alert("Lỗi", "Không thể phát bài hát");
    //     }
    // };

    return (
        <Animated.View
            style={[
                {
                    flexDirection: "row",
                    alignItems: "center",
                    paddingHorizontal: 16,
                    backgroundColor: isCurrentTrack
                        ? "rgba(29, 185, 84, 0.1)"
                        : "transparent",
                    borderRadius: 8,
                    marginHorizontal: 8,
                    marginVertical: 2,
                },
                animatedStyle,
            ]}
        >
            <TouchableOpacity
                onPress={handleTrackPress}
                activeOpacity={0.7}
                style={{
                    flex: 1,
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 12,
                }}
            >
                <View style={{ position: "relative" }}>
                    {item.imageUrl ? (
                        <Image
                            source={{ uri: item.imageUrl }}
                            style={{
                                width: 56,
                                height: 56,
                                borderRadius: 8,
                                marginRight: 12,
                            }}
                        />
                    ) : (
                        <View
                            style={{
                                width: 56,
                                height: 56,
                                borderRadius: 8,
                                marginRight: 12,
                                backgroundColor: "rgba(255,255,255,0.1)",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <Ionicons
                                name="musical-notes"
                                size={28}
                                color="#1DB954"
                            />
                        </View>
                    )}

                    {isCurrentTrack && (
                        <View
                            style={{
                                position: "absolute",
                                bottom: 4,
                                right: 16,
                                backgroundColor: "#1DB954",
                                borderRadius: 12,
                                padding: 4,
                            }}
                        >
                            <Ionicons
                                name={isPlaying ? "play" : "pause"}
                                size={12}
                                color="#000"
                            />
                        </View>
                    )}
                </View>

                {/* Track Info */}
                <View style={{ flex: 1 }}>
                    <Text
                        style={{
                            color: isCurrentTrack ? "#1DB954" : "white",
                            fontSize: 16,
                            fontWeight: isCurrentTrack ? "800" : "700",
                        }}
                        numberOfLines={1}
                    >
                        {item.title}
                    </Text>

                    <View
                        style={{
                            flexDirection: "row",
                            alignItems: "center",
                            marginTop: 4,
                        }}
                    >
                        {isCurrentTrack && isPlaying && (
                            <View
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    marginRight: 8,
                                }}
                            >
                                <View
                                    style={{
                                        width: 3,
                                        height: 12,
                                        backgroundColor: "#1DB954",
                                        borderRadius: 2,
                                        marginRight: 2,
                                    }}
                                />
                                <View
                                    style={{
                                        width: 3,
                                        height: 8,
                                        backgroundColor: "#1DB954",
                                        borderRadius: 2,
                                        marginRight: 2,
                                    }}
                                />
                                <View
                                    style={{
                                        width: 3,
                                        height: 14,
                                        backgroundColor: "#1DB954",
                                        borderRadius: 2,
                                    }}
                                />
                            </View>
                        )}

                        <Text
                            style={{
                                color: isCurrentTrack
                                    ? "#1DB954"
                                    : "rgba(255,255,255,0.6)",
                                fontSize: 13,
                            }}
                            numberOfLines={1}
                        >
                            {item.artistName}
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>

            {/* Menu Button */}
            {onMenuPress && (
                <TouchableOpacity
                    onPress={handleMenuPress}
                    style={{
                        paddingVertical: 12,
                        paddingLeft: 12,
                        paddingRight: 4,
                    }}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <Ionicons
                        name="ellipsis-vertical"
                        size={20}
                        color={isCurrentTrack ? "#1DB954" : "gray"}
                    />
                </TouchableOpacity>
            )}
        </Animated.View>
    );
};

export default SongItem;
