import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
    Image,
    ScrollView,
    StatusBar,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export interface PlaylistData {
    id: number;
    title: string;
    imageUrl: string;
    playlistId: string;
    subtitle?: string;
    tracks?: any[];
}

export default function PlaylistListView({ onPressItem, onBack }: any) {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const [ready, setReady] = useState(false);

    const { title, playlists, subtitle: listSubtitle } = useLocalSearchParams();

    useEffect(() => {
        requestAnimationFrame(() => setReady(true));
    }, []);

    // ❗❗ Hook ALWAYS RUN — Không đặt sau return nữa
    const parsedPlaylists: PlaylistData[] = useMemo(() => {
        try {
            return playlists ? JSON.parse(playlists as string) : [];
        } catch {
            return [];
        }
    }, [playlists]);

    const rows = useMemo(() => {
        const list: PlaylistData[][] = [];
        for (let i = 0; i < parsedPlaylists.length; i += 2) {
            list.push(parsedPlaylists.slice(i, i + 2));
        }
        return list;
    }, [parsedPlaylists]);

    // Đây là chỗ return placeholder
    if (!ready || !insets.top) {
        return <View style={{ flex: 1 }} />;
    }

    const HEADER_HEIGHT = 80;

    const handlePressItem = (item: PlaylistData) => {
        if (onPressItem) return onPressItem(item);

        router.push({
            pathname: `/(tabs)/home/playlist/${item.id}` as any,
            params: {
                albumTitle: item.title,
                subtitle: title || listSubtitle,
                image: item.imageUrl,
                playlistId: item.playlistId,
            },
        });
    };

    return (
        <View style={{ flex: 1 }}>
            <StatusBar translucent={false} />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingTop: HEADER_HEIGHT + insets.top - 45,
                    paddingHorizontal: 16,
                    paddingBottom: 20,
                }}
            >
                {rows.map((row, rowIndex) => (
                    <View
                        key={rowIndex}
                        style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                        }}
                    >
                        {row.map((playlist) => (
                            <TouchableOpacity
                                key={playlist.id}
                                onPress={() => handlePressItem(playlist)}
                                activeOpacity={0.7}
                                style={{
                                    width: "48%",
                                    marginBottom: 28,
                                }}
                            >
                                <Image
                                    source={{ uri: playlist.imageUrl }}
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
                                        fontSize: 14,
                                        fontWeight: "600",
                                    }}
                                    numberOfLines={2}
                                >
                                    {playlist.title}
                                </Text>

                                {playlist.subtitle && (
                                    <Text
                                        style={{
                                            color: "#9ca3af",
                                            fontSize: 13,
                                            marginTop: 2,
                                        }}
                                        numberOfLines={1}
                                    >
                                        {playlist.subtitle}
                                    </Text>
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>
                ))}
            </ScrollView>

            <View
                style={{
                    position: "absolute",
                    top: insets.top,
                    left: 0,
                    right: 0,
                    height: HEADER_HEIGHT,
                    paddingHorizontal: 16,
                    flexDirection: "row",
                    alignItems: "center",
                    marginTop: -55,
                }}
            >
                <TouchableOpacity
                    onPress={onBack ? onBack : () => router.back()}
                    style={{ padding: 6 }}
                >
                    <Ionicons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>

                <View style={{ flex: 1, alignItems: "center" }}>
                    <Text
                        style={{
                            color: "white",
                            fontSize: 22,
                            fontWeight: "800",
                            textAlign: "center",
                        }}
                        numberOfLines={1}
                    >
                        {title}
                    </Text>

                    {listSubtitle && (
                        <Text
                            style={{
                                color: "#9ca3af",
                                fontSize: 14,
                                marginTop: 2,
                                textAlign: "center",
                            }}
                            numberOfLines={1}
                        >
                            {listSubtitle}
                        </Text>
                    )}
                </View>
            </View>
        </View>
    );
}
