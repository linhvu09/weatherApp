import { SimplifiedTrack } from "@/types/playlist";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRef } from "react";
import {
    Animated,
    ImageBackground,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

interface HorizontalTrackCardProps {
    item: SimplifiedTrack;
    cardWidth: number;
    cardHeight: number;
    onMenuPress: (item: SimplifiedTrack) => void;
    onPress?: (item: SimplifiedTrack) => void;
}

export function HorizontalTrackCard({
    item,
    cardWidth,
    cardHeight,
    onMenuPress,
    onPress,
}: HorizontalTrackCardProps) {
    const imageUrl =
        item.imageUrl || "https://via.placeholder.com/160.png?text=No+Image";
    const artistName = item.artistName || "Unknown Artist";
    const title = item.title || "Unknown Title";

    const scaleAnim = useRef(new Animated.Value(1)).current;
    const brightnessAnim = useRef(new Animated.Value(0)).current;
    const shadowAnim = useRef(new Animated.Value(2)).current;

    const onPressIn = () => {
        Animated.parallel([
            Animated.spring(scaleAnim, {
                toValue: 1.03,
                friction: 7,
                tension: 50,
                useNativeDriver: true,
            }),
            Animated.timing(brightnessAnim, {
                toValue: 0.05,
                duration: 200,
                useNativeDriver: true,
            }),
            Animated.timing(shadowAnim, {
                toValue: 8,
                duration: 200,
                useNativeDriver: false,
            }),
        ]).start();
    };

    const onPressOut = () => {
        Animated.parallel([
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 7,
                tension: 50,
                useNativeDriver: true,
            }),
            Animated.timing(brightnessAnim, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
            }),
            Animated.timing(shadowAnim, {
                toValue: 2,
                duration: 200,
                useNativeDriver: false,
            }),
        ]).start();
    };

    const brightness = brightnessAnim.interpolate({
        inputRange: [0, 0.1],
        outputRange: [1, 1.05],
    });

    const handlePress = () => {
        if (onPress) {
            onPress(item);
        }
    };

    const CARD_TEXT_HEIGHT = cardHeight - cardWidth;

    return (
        <Animated.View
            style={{
                marginHorizontal: 8,
                borderRadius: 20,
                borderWidth: 1.5,
                borderColor: "rgba(255,255,255,0.2)",
                overflow: "hidden",
                shadowColor: "#fff",
                shadowOpacity: 0.15,
                shadowRadius: shadowAnim,
                shadowOffset: { width: 0, height: shadowAnim },
            }}
        >
            <Animated.View
                style={{
                    flex: 1,
                    transform: [{ scale: scaleAnim }, { scale: brightness }],
                }}
            >
                <TouchableOpacity
                    style={{ width: cardWidth, height: cardHeight }}
                    activeOpacity={0.9}
                    onPressIn={onPressIn}
                    onPressOut={onPressOut}
                    onPress={handlePress}
                >
                    <ImageBackground
                        source={{ uri: imageUrl }}
                        style={{ width: "100%", height: cardWidth }}
                        imageStyle={{ borderRadius: 20 }}
                    >
                        <LinearGradient
                            colors={["rgba(255,255,255,0.15)", "transparent"]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={{
                                position: "absolute",
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                borderRadius: 20,
                            }}
                        />

                        <TouchableOpacity
                            onPress={() => onMenuPress(item)}
                            style={{
                                position: "absolute",
                                top: 6,
                                right: 6,
                                width: 28,
                                height: 40,
                                backgroundColor: "rgba(0,0,0,0.4)",
                                borderRadius: 14,
                                justifyContent: "center",
                                alignItems: "center",
                            }}
                        >
                            <Ionicons
                                name="ellipsis-vertical"
                                size={20}
                                color="white"
                            />
                        </TouchableOpacity>
                    </ImageBackground>

                    <View
                        style={{
                            height: CARD_TEXT_HEIGHT,
                            justifyContent: "center",
                            paddingHorizontal: 8,
                        }}
                    >
                        <Text
                            style={{
                                color: "white",
                                fontSize: 14,
                                fontWeight: "700",
                                textShadowColor: "rgba(0,0,0,0.3)",
                                textShadowOffset: { width: 0, height: 1 },
                                textShadowRadius: 4,
                            }}
                            numberOfLines={1}
                        >
                            {title}
                        </Text>
                        <Text
                            style={{
                                color: "#AAAAAA",
                                fontSize: 12,
                                marginTop: 2,
                                textShadowColor: "rgba(0,0,0,0.2)",
                                textShadowOffset: { width: 0, height: 1 },
                                textShadowRadius: 3,
                            }}
                            numberOfLines={1}
                        >
                            {artistName}
                        </Text>
                    </View>
                </TouchableOpacity>
            </Animated.View>
        </Animated.View>
    );
}
