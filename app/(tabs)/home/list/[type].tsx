import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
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

    useEffect(() => {
        requestAnimationFrame(() => setReady(true));
    }, []);

    const { title, playlists, subtitle: listSubtitle } = useLocalSearchParams();

    if (!ready || !insets.top) {
        return <View style={{ flex: 1 }} />;
    }

    let parsedPlaylists: PlaylistData[] = [];
    try {
        parsedPlaylists = playlists ? JSON.parse(playlists as string) : [];
    } catch {}

    const rows: PlaylistData[][] = [];
    for (let i = 0; i < parsedPlaylists.length; i += 2) {
        rows.push(parsedPlaylists.slice(i, i + 2));
    }

    const handlePressItem = (item: any) => {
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

    const HEADER_HEIGHT = 80;
    const HEADER_TOP_OFFSET = -45;

    return (
        <View style={{ flex: 1 }}>
            <StatusBar translucent={false} />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingTop: HEADER_HEIGHT + insets.top + HEADER_TOP_OFFSET,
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
                            <TouchableOpacity
                                key={playlist.id}
                                onPress={() => handlePressItem(playlist)}
                                activeOpacity={0.7}
                                style={{
                                    width: "48%",
                                    marginBottom: 30,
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
                                            fontSize: 14,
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
                    style={{}}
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
