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

interface TrackMenuModalProps {
    visible: boolean;
    track: any;
    onClose: () => void;
    onSuccess?: () => void;
}

export default function TrackMenuModal({
    visible,
    track,
    onClose,
    onSuccess,
}: TrackMenuModalProps) {
    const { addToQueue, currentTrack, playTrack } = usePlayer();

    const handleAddToQueue = async () => {
        if (!track) return;

        try {
            const trackData = await trackService.getTrackById(track.id);

            const trackToAdd = {
                id: track.id,
                name: track.name,
                artists: track.artists,
                album: track.album,
                duration_ms: track.duration_ms,
                preview_url: trackData.preview_url || track.preview_url,
                uri: track.uri,
            };

            // Nếu chưa có bài nào → set làm bài hiện tại (KHÔNG phát)
            if (!currentTrack) {
                playTrack(trackToAdd, false); // autoPlay = false
                onClose();
                onSuccess?.();
                Alert.alert(
                    "Đã thêm",
                    `"${track.name}" sẵn sàng phát. Thêm bài khác hoặc ấn Play để bắt đầu.`,
                );
            } else {
                // Có bài rồi → thêm vào queue
                addToQueue(trackToAdd);
                onClose();
                onSuccess?.();
                Alert.alert(
                    "Thành công",
                    `Đã thêm "${track.name}" vào hàng đợi`,
                );
            }
        } catch (error) {
            console.error("Error adding to queue:", error);
            Alert.alert("Lỗi", "Không thể thêm vào hàng đợi");
        }
    };

    if (!track) return null;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <TouchableOpacity
                className="flex-1 bg-black/50"
                activeOpacity={1}
                onPress={onClose}
            >
                <View className="flex-1 justify-end">
                    <TouchableOpacity activeOpacity={1}>
                        <View className="bg-neutral-900 rounded-t-3xl p-6 pb-10">
                            {/* Track Info */}
                            <View className="flex-row items-center mb-6">
                                <Image
                                    source={{
                                        uri: track.album.images?.[0]?.url,
                                    }}
                                    className="w-12 h-12 rounded-lg mr-3"
                                />
                                <View className="flex-1">
                                    <Text
                                        className="text-white font-semibold"
                                        numberOfLines={1}
                                    >
                                        {track.name}
                                    </Text>
                                    <Text
                                        className="text-gray-400 text-sm"
                                        numberOfLines={1}
                                    >
                                        {track.artists[0].name}
                                    </Text>
                                </View>
                            </View>

                            {/* Menu Options */}
                            <TouchableOpacity
                                className="flex-row items-center py-5"
                                onPress={handleAddToQueue}
                            >
                                <Ionicons name="list" size={24} color="white" />
                                <Text className="text-white text-base ml-4">
                                    Thêm vào hàng đợi
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        </Modal>
    );
}
