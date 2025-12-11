import { usePlayer } from "@/contexts/PlayerContext";
import { trackService } from "@/services";
import { Ionicons } from "@expo/vector-icons";
import {
    Alert,
    Image,
    Modal,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

interface MenuAction {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    onPress: () => void;
    color?: string;
    bgColor?: string;
}

interface TrackMenuModalProps {
    visible: boolean;
    track: any;
    onClose: () => void;
    onSuccess?: () => void;
    customActions?: MenuAction[];
    showAddToQueue?: boolean;
}

export default function TrackMenuModal({
    visible,
    track,
    onClose,
    onSuccess,
    customActions = [],
    showAddToQueue = true,
}: TrackMenuModalProps) {
    const { addToQueue, currentTrack, playTrack } = usePlayer();

    const handleAddToQueue = async () => {
        if (!track) return;

        try {
            const data = await trackService.getTrackById(track.id);

            const trackToAdd = {
                id: track.id,
                name: track.name || track.title,
                artists: track.artists || [{ id: "1", name: track.artist }],
                album: track.album || {
                    id: "1",
                    name: track.title,
                    images: [{ url: track.coverUrl, height: 640, width: 640 }],
                },
                duration_ms: track.duration_ms || track.duration,
                preview_url: data.preview_url || track.preview_url,
                uri: track.uri || `spotify:track:${track.id}`,
            };

            const message = !currentTrack
                ? {
                      title: "Đã thêm",
                      content: `"${trackToAdd.name}" sẵn sàng phát. Thêm bài khác hoặc ấn Play để bắt đầu.`,
                      action: () => playTrack(trackToAdd, false),
                  }
                : {
                      title: "Thành công",
                      content: `Đã thêm "${trackToAdd.name}" vào hàng đợi`,
                      action: () => addToQueue(trackToAdd),
                  };

            message.action();
            onClose();
            onSuccess?.();
            Alert.alert(message.title, message.content);
        } catch (error) {
            console.error("Error adding to queue:", error);
            Alert.alert("Lỗi", "Không thể thêm vào hàng đợi");
        }
    };

    if (!track) return null;

    const albumImage =
        track.album?.images?.[0]?.url || track.coverUrl || track.imageUrl;
    const trackName = track.name || track.title;
    const artistName =
        track.artists?.[0]?.name || track.artist || track.artistName;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <TouchableOpacity
                className="flex-1 bg-black/80"
                activeOpacity={1}
                onPress={onClose}
            >
                <View className="flex-1 justify-end">
                    <TouchableOpacity activeOpacity={1}>
                        <View className="bg-neutral-900 rounded-t-3xl px-6 py-6">
                            {/* Track Info */}
                            <View className="flex-row items-center mb-6 pb-6 border-b border-neutral-800">
                                {albumImage ? (
                                    <Image
                                        source={{ uri: albumImage }}
                                        className="w-14 h-14 rounded-lg mr-4"
                                    />
                                ) : (
                                    <View className="w-14 h-14 bg-neutral-800 rounded-lg mr-4 items-center justify-center">
                                        <Ionicons
                                            name="musical-notes"
                                            size={24}
                                            color="#1DB954"
                                        />
                                    </View>
                                )}
                                <View className="flex-1">
                                    <Text
                                        className="text-white font-semibold text-base mb-1"
                                        numberOfLines={1}
                                    >
                                        {trackName}
                                    </Text>
                                    <Text
                                        className="text-gray-400 text-sm"
                                        numberOfLines={1}
                                    >
                                        {artistName}
                                    </Text>
                                </View>
                            </View>

                            {/* Custom Actions */}
                            {customActions.map((action, index) => (
                                <TouchableOpacity
                                    key={index}
                                    onPress={() => {
                                        action.onPress();
                                        onClose();
                                    }}
                                    className={`flex-row items-center py-4 px-4 rounded-xl mb-3 ${action.bgColor || "bg-neutral-800"}`}
                                >
                                    <View
                                        className={`w-10 h-10 rounded-full items-center justify-center mr-4 ${action.bgColor?.replace("bg-", "bg-") || "bg-neutral-700"}`}
                                    >
                                        <Ionicons
                                            name={action.icon}
                                            size={20}
                                            color={action.color || "#fff"}
                                        />
                                    </View>
                                    <Text
                                        className={`font-semibold text-base ${action.color ? `text-[${action.color}]` : "text-white"}`}
                                        style={{
                                            color: action.color || "#fff",
                                        }}
                                    >
                                        {action.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}

                            {/* Add to Queue */}
                            {showAddToQueue && (
                                <TouchableOpacity
                                    className="flex-row items-center py-4 px-4 rounded-xl bg-neutral-800 mb-3"
                                    onPress={handleAddToQueue}
                                >
                                    <View className="w-10 h-10 bg-green-500/20 rounded-full items-center justify-center mr-4">
                                        <Ionicons
                                            name="list"
                                            size={20}
                                            color="#1DB954"
                                        />
                                    </View>
                                    <Text className="text-white font-medium text-base">
                                        Thêm vào hàng đợi
                                    </Text>
                                </TouchableOpacity>
                            )}

                            {/* Close Button */}
                            <TouchableOpacity
                                onPress={onClose}
                                className="py-4 px-4 rounded-xl bg-neutral-800 items-center mt-2"
                            >
                                <Text className="text-gray-400 font-medium text-base">
                                    Đóng
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        </Modal>
    );
}
