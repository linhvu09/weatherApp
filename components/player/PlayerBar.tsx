import { usePlayer } from "@/contexts/PlayerContext";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Image, Text, TouchableOpacity, View } from "react-native";

export function PlayerBar() {
    const router = useRouter();
    const { currentTrack, isPlaying, togglePlayPause, playTrack } = usePlayer();

    const handleClose = () => playTrack(null as any);

    if (!currentTrack) return null;

    return (
        <View
            className="absolute left-0 right-0 px-2 pb-2"
            style={{
                bottom: 80,
                zIndex: 100,
            }}
        >
            <TouchableOpacity
                onPress={() => router.push(`/player/${currentTrack.id}`)}
                activeOpacity={0.85}
                style={{
                    backgroundColor: "rgba(20,20,20,0.88)",
                    borderRadius: 14,
                    paddingVertical: 10,
                    paddingHorizontal: 14,
                    flexDirection: "row",
                    alignItems: "center",
                    shadowColor: "#000",
                    shadowOpacity: 0.2,
                    shadowRadius: 6,
                    elevation: 8,
                }}
            >
                {/* Ảnh */}
                <Image
                    source={{ uri: currentTrack.album.images?.[0]?.url }}
                    style={{
                        width: 48,
                        height: 48,
                        borderRadius: 8,
                        marginRight: 12,
                    }}
                />

                {/* Info */}
                <View style={{ flex: 1 }}>
                    <Text
                        style={{
                            color: "white",
                            fontSize: 14,
                            fontWeight: "600",
                        }}
                        numberOfLines={1}
                    >
                        {currentTrack.name}
                    </Text>
                    <Text
                        style={{
                            color: "#aaa",
                            fontSize: 12,
                            marginTop: 2,
                        }}
                        numberOfLines={1}
                    >
                        {currentTrack.artists.map((a) => a.name).join(", ")}
                    </Text>
                </View>

                <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <TouchableOpacity
                        onPress={(e) => {
                            e.stopPropagation();
                            togglePlayPause();
                        }}
                        style={{
                            width: 36,
                            height: 36,
                            justifyContent: "center",
                            alignItems: "center",
                        }}
                    >
                        <Ionicons
                            name={isPlaying ? "pause" : "play"}
                            size={22}
                            color="white"
                        />
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={(e) => {
                            e.stopPropagation();
                            handleClose();
                        }}
                        style={{
                            width: 36,
                            height: 36,
                            justifyContent: "center",
                            alignItems: "center",
                        }}
                    >
                        <Ionicons name="close" size={20} color="#bbb" />
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        </View>
    );
}
