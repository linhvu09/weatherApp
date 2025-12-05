import {
    DarkTheme,
    DefaultTheme,
    ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import "../global.css";

import { PlayerProvider } from "@/contexts/PlayerContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useLibraryStore } from "@/stores/library.store";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Toast from "react-native-toast-message";

export default function RootLayout() {
    const colorScheme = useColorScheme();
    const { setCounts, setLoading } = useLibraryStore();

    // useEffect(() => {
    //     const loadCounts = async () => {
    //         try {
    //             setLoading(true);

    //             const [
    //                 artists,
    //                 followedPlaylists,
    //                 userPlaylists,
    //                 likedSongsCount,
    //             ] = await Promise.all([
    //                 followingService.getFollowingArtists(),
    //                 playlistService.getLocalFollowedPlaylists(),
    //                 playlistService.getUserPlaylists(),
    //                 trackService.getLikedSongsCount(),
    //             ]);

    //             setCounts({
    //                 likedSongs: likedSongsCount,
    //                 downloads: 0,
    //                 playlists: followedPlaylists.length + userPlaylists.length,
    //                 artists: artists.length,
    //             });
    //         } catch (error) {
    //             console.error("Error loading counts:", error);
    //         } finally {
    //             setLoading(false);
    //         }
    //     };

    //     loadCounts();
    // }, []);

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <PlayerProvider>
                <ThemeProvider
                    value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
                >
                    <Stack screenOptions={{ headerShown: false }}>
                        <Stack.Screen name="index" />
                        <Stack.Screen
                            name="(tabs)"
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen name="auth" />
                        <Stack.Screen
                            name="player"
                            options={{
                                presentation: "modal",
                                animation: "slide_from_bottom",
                            }}
                        />
                        <Stack.Screen
                            name="modal"
                            options={{
                                presentation: "modal",
                                headerShown: true,
                                title: "Modal",
                            }}
                        />
                    </Stack>
                    <StatusBar style="auto" />
                </ThemeProvider>
            </PlayerProvider>
            <Toast topOffset={60} bottomOffset={100} />
        </GestureHandlerRootView>
    );
}
