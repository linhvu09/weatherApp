import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, usePathname, useRouter } from "expo-router";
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
    const pathname = usePathname();
    const insets = useSafeAreaInsets();

    const [ready, setReady] = useState(false);

    useEffect(() => {
        requestAnimationFrame(() => setReady(true));
    }, []);

    const { title, playlists, subtitle: listSubtitle } = useLocalSearchParams();

    if (!ready) {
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

        const isSearchTab = pathname.includes("/search/");
        const playlistRoute = isSearchTab
            ? `/(tabs)/search/playlist/${item.id}`
            : `/(tabs)/home/playlist/${item.id}`;

        router.push({
            pathname: playlistRoute as any,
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

            {/* HEADER GIỐNG SONG DETAIL */}
            <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
                <TouchableOpacity
                    onPress={onBack ? onBack : () => router.back()}
                    style={{
                        position: "absolute",
                        top: insets.top + 10,
                        left: 16,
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
                        marginTop: insets.top + 4,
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
                            textAlign: "center",
                            marginTop: 4,
                        }}
                        numberOfLines={1}
                    >
                        {listSubtitle}
                    </Text>
                )}
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingHorizontal: 16,
                    paddingBottom: 20,
                    paddingTop: 20,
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
            <View style={{ height: 60 }} />
        </View>
    );
}
