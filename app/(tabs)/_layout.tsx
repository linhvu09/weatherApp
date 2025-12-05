import { HapticTab } from "@/components/haptic-tab";
import { PlayerBar } from "@/components/player/PlayerBar";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { BlurView } from "expo-blur";
import { Tabs } from "expo-router";
import { Platform, StyleSheet } from "react-native";

const TAB_BAR_HEIGHT = Platform.OS === "ios" ? 80 : 70;
const TAB_BAR_PADDING_BOTTOM = Platform.OS === "ios" ? 20 : 10;

const blurViewStyle = {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(18, 18, 18, 0.85)",
    overflow: "hidden" as const,
};

const tabScreens = [
    {
        name: "home",
        title: "Trang chủ",
        iconDefault: "house",
        iconFocused: "house.fill",
    },
    {
        name: "search",
        title: "Tìm kiếm",
        iconDefault: "magnifyingglass",
        iconFocused: "magnifyingglass",
    },
    {
        name: "library",
        title: "Thư viện",
        iconDefault: "music.note",
        iconFocused: "music.note.list",
    },
    {
        name: "profile/index",
        title: "Hồ sơ",
        iconDefault: "person",
        iconFocused: "person.fill",
    },
] as const;

export default function TabLayout() {
    return (
        <>
            <Tabs
                screenOptions={{
                    headerShown: false,
                    tabBarShowLabel: true,
                    tabBarStyle: {
                        position: "absolute",
                        backgroundColor: "transparent",
                        borderTopWidth: 0,
                        height: TAB_BAR_HEIGHT,
                        paddingBottom: TAB_BAR_PADDING_BOTTOM,
                        paddingTop: 10,
                        elevation: 0,
                    },
                    tabBarBackground: () => (
                        <BlurView
                            intensity={95}
                            tint="dark"
                            style={blurViewStyle}
                        />
                    ),
                    tabBarActiveTintColor: "#FFFFFF",
                    tabBarInactiveTintColor: "#B3B3B3",
                    tabBarLabelStyle: {
                        fontSize: 10,
                        fontWeight: "600",
                        marginTop: 4,
                    },
                    tabBarItemStyle: {
                        paddingVertical: 4,
                    },
                    tabBarButton: HapticTab,
                }}
            >
                {tabScreens.map(({ name, title, iconDefault, iconFocused }) => (
                    <Tabs.Screen
                        key={name}
                        name={name}
                        options={{
                            title,
                            tabBarIcon: ({ color, focused }) => (
                                <IconSymbol
                                    size={focused ? 28 : 24}
                                    name={focused ? iconFocused : iconDefault}
                                    color={color}
                                />
                            ),
                        }}
                    />
                ))}
            </Tabs>

            <PlayerBar />
        </>
    );
}
