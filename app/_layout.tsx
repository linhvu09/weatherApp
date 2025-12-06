import {
    DarkTheme,
    DefaultTheme,
    ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import "../global.css";

import { LikedSongsProvider } from "@/contexts/LikedSongsContext";
import { PlayerProvider } from "@/contexts/PlayerContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

const CustomDarkTheme = {
    ...DarkTheme,
    colors: {
        ...DarkTheme.colors,
        background: "#080808",
        card: "#080808",
        primary: "#1DB954",
    },
};

export default function RootLayout() {
    const colorScheme = useColorScheme();

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <View style={{ flex: 1, backgroundColor: "#080808" }}>
                <PlayerProvider>
                    <LikedSongsProvider>
                        <ThemeProvider
                            value={
                                colorScheme === "dark"
                                    ? CustomDarkTheme
                                    : DefaultTheme
                            }
                        >
                            <Stack
                                screenOptions={{
                                    headerShown: false,
                                    contentStyle: {
                                        backgroundColor: "#080808",
                                    },
                                }}
                            >
                                <Stack.Screen name="index" />
                                <Stack.Screen
                                    name="(tabs)"
                                    options={{ headerShown: false }}
                                />
                                <Stack.Screen name="auth" />
                                <Stack.Screen
                                    name="library"
                                    options={{ headerShown: false }}
                                />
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
                            <StatusBar style="light" />
                        </ThemeProvider>
                    </LikedSongsProvider>
                </PlayerProvider>
            </View>
        </GestureHandlerRootView>
    );
}
