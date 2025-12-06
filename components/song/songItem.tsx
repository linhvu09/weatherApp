import { SimplifiedTrack } from "@/types/playlist";
import { Ionicons } from "@expo/vector-icons";
import { Image, Text, TouchableOpacity, View } from "react-native";

interface SongItemProps {
    item: SimplifiedTrack;
    onPress?: () => void;
    onMenuPress?: () => void;
}

const SongItem = ({ item, onPress, onMenuPress }: SongItemProps) => {
    const handleTrackPress = () => {
        if (onPress) {
            onPress();
        }
    };

    const handleMenuPress = () => {
        if (onMenuPress) {
            onMenuPress();
        }
    };

    return (
        <View
            style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: 16,
            }}
        >
            <TouchableOpacity
                onPress={handleTrackPress}
                style={{
                    flex: 1,
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 8,
                }}
            >
                {item.imageUrl ? (
                    <Image
                        source={{ uri: item.imageUrl }}
                        style={{
                            width: 48,
                            height: 48,
                            borderRadius: 8,
                            marginRight: 12,
                        }}
                    />
                ) : (
                    <View
                        style={{
                            width: 48,
                            height: 48,
                            borderRadius: 8,
                            marginRight: 12,
                            backgroundColor: "#333",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <Ionicons
                            name="musical-notes"
                            size={24}
                            color="#1DB954"
                        />
                    </View>
                )}

                <View style={{ flex: 1 }}>
                    <Text
                        style={{
                            color: "white",
                            fontSize: 16,
                            fontWeight: "700",
                        }}
                        numberOfLines={1}
                    >
                        {item.title}
                    </Text>

                    <Text
                        style={{
                            color: "rgba(255,255,255,0.6)",
                            fontSize: 12,
                            marginTop: 4,
                        }}
                        numberOfLines={1}
                    >
                        {item.artistName}
                    </Text>
                </View>
            </TouchableOpacity>

            {onMenuPress && (
                <TouchableOpacity
                    onPress={handleMenuPress}
                    style={{ paddingVertical: 8, paddingLeft: 12 }}
                >
                    <Ionicons name="ellipsis-vertical" size={20} color="gray" />
                </TouchableOpacity>
            )}
        </View>
    );
};

export default SongItem;
