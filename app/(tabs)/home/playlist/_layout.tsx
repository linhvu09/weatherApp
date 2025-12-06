import { Stack } from "expo-router";

export default function PlaylistLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
                animation: "default",
                presentation: "card",
                gestureEnabled: true,
                animationDuration: 300,
            }}
        />
    );
}
