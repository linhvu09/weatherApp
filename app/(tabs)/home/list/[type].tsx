import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export interface PlaylistData {
    id: number;
    title: string;
    imageUrl: string;
    playlistId: string;
    tracks?: any[];
}

interface PlaylistListViewProps {
    onPressItem?: (item: PlaylistData) => void; // callback khi nhấn vào playlist
    onBack?: () => void; // callback khi nhấn back
}

// Component hiển thị từng playlist
const SongItem: React.FC<{
    item: PlaylistData;
    onPress?: (item: PlaylistData) => void;
}> = ({ item, onPress }) => (
    <TouchableOpacity
        style={{ flex: 1, margin: 8, alignItems: "center" }}
        onPress={() => onPress && onPress(item)}
        activeOpacity={0.7}
    >
        <Image
            source={{ uri: item.imageUrl }}
            style={{
                width: 150,
                height: 150,
                borderRadius: 12,
                marginBottom: 8,
            }}
        />
        <Text
            style={{
                color: "white",
                fontSize: 16,
                fontWeight: "600",
                textAlign: "center",
            }}
            numberOfLines={2}
        >
            {item.title}
        </Text>
    </TouchableOpacity>
);

export default function PlaylistListView({
    onPressItem,
    onBack,
}: PlaylistListViewProps) {
    const router = useRouter();
    const { title, playlists } = useLocalSearchParams();

    let parsedPlaylists: PlaylistData[] = [];
    try {
        parsedPlaylists = playlists ? JSON.parse(playlists as string) : [];
    } catch (e) {
        console.log("Failed to parse playlists:", e);
    }

    const rows: PlaylistData[][] = [];
    for (let i = 0; i < parsedPlaylists.length; i += 2) {
        rows.push(parsedPlaylists.slice(i, i + 2));
    }

    return (
        <SafeAreaView
            style={{ flex: 1, backgroundColor: "black" }}
            edges={["bottom"]}
        >
            <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
                <TouchableOpacity
                    onPress={onBack ? onBack : () => router.back()}
                    style={{
                        position: "absolute",
                        top: 10,
                        left: 10,
                        zIndex: 10,
                        backgroundColor: "rgba(0,0,0,0.5)",
                        borderRadius: 999,
                        padding: 8,
                    }}
                >
                    <Ionicons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>

                <Text
                    style={{
                        color: "white",
                        fontSize: 24,
                        fontWeight: "800",
                        textAlign: "center",
                        marginTop: 4,
                    }}
                >
                    {title}
                </Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                {rows.map((row, index) => (
                    <View
                        key={index}
                        style={{ flexDirection: "row", paddingHorizontal: 8 }}
                    >
                        {row.map((playlist) => (
                            <SongItem
                                key={playlist.id}
                                item={playlist}
                                onPress={onPressItem}
                            />
                        ))}
                    </View>
                ))}
                <View style={{ height: 20 }} />
            </ScrollView>
        </SafeAreaView>
    );
}
