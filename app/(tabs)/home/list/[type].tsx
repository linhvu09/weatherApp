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
    subtitle?: string;
    tracks?: any[];
}

interface PlaylistListViewProps {
    onPressItem?: (item: PlaylistData) => void;
    onBack?: () => void;
}

const PlaylistItem: React.FC<{
    item: PlaylistData;
    onPress?: (item: PlaylistData) => void;
}> = ({ item, onPress }) => (
    <TouchableOpacity
        onPress={() => onPress && onPress(item)}
        activeOpacity={0.7}
        style={{
            width: "48%",
            marginBottom: 4,
            paddingTop: 16,
        }}
    >
        <Image
            source={{ uri: item.imageUrl }}
            style={{
                width: "100%",
                aspectRatio: 1,
                borderRadius: 12,
                marginBottom: 8,
            }}
        />

        <Text
            style={{
                color: "white",
                fontSize: 16,
                fontWeight: "600",
            }}
            numberOfLines={2}
        >
            {item.title}
        </Text>

        {item.subtitle && (
            <Text
                style={{
                    color: "#9ca3af",
                    fontSize: 14,
                    marginTop: 2,
                }}
                numberOfLines={1}
            >
                {item.subtitle}
            </Text>
        )}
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

    const handlePressItem = (item: PlaylistData) => {
        if (onPressItem) {
            onPressItem(item);
            return;
        }

        router.push({
            pathname: `/(tabs)/home/playlist/${item.id}` as any,
            params: {
                albumTitle: item.title,
                subtitle: item.subtitle ?? "",
                image: item.imageUrl,
                playlistId: item.playlistId,
            },
        });
    };

    return (
        <SafeAreaView style={{ flex: 1 }} edges={["bottom"]}>
            <View
                style={{
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    position: "relative",
                }}
            >
                <TouchableOpacity
                    onPress={onBack ? onBack : () => router.back()}
                    style={{
                        position: "absolute",
                        top: 12,
                        left: 12,
                        backgroundColor: "rgba(0,0,0,0.5)",
                        borderRadius: 999,
                        padding: 8,
                        zIndex: 10,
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

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingHorizontal: 16,
                    paddingBottom: 20,
                }}
            >
                {rows.map((row, index) => (
                    <View
                        key={index}
                        style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                        }}
                    >
                        {row.map((playlist) => (
                            <PlaylistItem
                                key={playlist.id}
                                item={playlist}
                                onPress={() => handlePressItem(playlist)}
                            />
                        ))}
                    </View>
                ))}
            </ScrollView>
        </SafeAreaView>
    );
}
