import { authService } from "@/services";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

export default function WelcomeScreen() {
    const router = useRouter();
    const [oauthLoading, setOauthLoading] = useState<
        "google" | "facebook" | null
    >(null);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const bubble1 = useRef(new Animated.Value(0)).current;
    const bubble2 = useRef(new Animated.Value(0)).current;
    const bubble3 = useRef(new Animated.Value(0)).current;
    const bubble4 = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                tension: 40,
                friction: 8,
                useNativeDriver: true,
            }),
        ]).start();

        // Animated bubbles
        Animated.loop(
            Animated.sequence([
                Animated.timing(bubble1, {
                    toValue: 1,
                    duration: 4000,
                    useNativeDriver: true,
                }),
                Animated.timing(bubble1, {
                    toValue: 0,
                    duration: 4000,
                    useNativeDriver: true,
                }),
            ]),
        ).start();

        Animated.loop(
            Animated.sequence([
                Animated.timing(bubble2, {
                    toValue: 1,
                    duration: 5000,
                    useNativeDriver: true,
                }),
                Animated.timing(bubble2, {
                    toValue: 0,
                    duration: 5000,
                    useNativeDriver: true,
                }),
            ]),
        ).start();

        Animated.loop(
            Animated.sequence([
                Animated.timing(bubble3, {
                    toValue: 1,
                    duration: 6000,
                    useNativeDriver: true,
                }),
                Animated.timing(bubble3, {
                    toValue: 0,
                    duration: 6000,
                    useNativeDriver: true,
                }),
            ]),
        ).start();

        Animated.loop(
            Animated.sequence([
                Animated.timing(bubble4, {
                    toValue: 1,
                    duration: 7000,
                    useNativeDriver: true,
                }),
                Animated.timing(bubble4, {
                    toValue: 0,
                    duration: 7000,
                    useNativeDriver: true,
                }),
            ]),
        ).start();
    }, []);

    const handleGoogleLogin = async () => {
        try {
            setOauthLoading("google");
            const { user } = await authService.loginWithGoogle();

            Toast.show({
                type: "success",
                text1: "Thành công",
                text2: `Chào mừng ${user.displayName || user.username}!`,
                position: "top",
                visibilityTime: 2000,
            });

            setTimeout(() => {
                router.replace("/(tabs)/home");
            }, 500);
        } catch (error: any) {
            if (error.message !== "Đã hủy đăng nhập") {
                Toast.show({
                    type: "error",
                    text1: "Đăng nhập Google thất bại",
                    text2: error.message,
                    position: "top",
                });
            }
        } finally {
            setOauthLoading(null);
        }
    };

    const handleFacebookLogin = async () => {
        try {
            setOauthLoading("facebook");
            const { user } = await authService.loginWithFacebook();

            Toast.show({
                type: "success",
                text1: "Thành công",
                text2: `Chào mừng ${user.displayName || user.username}!`,
                position: "top",
                visibilityTime: 2000,
            });

            setTimeout(() => {
                router.replace("/(tabs)/home");
            }, 500);
        } catch (error: any) {
            if (error.message !== "Đã hủy đăng nhập") {
                Toast.show({
                    type: "error",
                    text1: "Đăng nhập Facebook thất bại",
                    text2: error.message,
                    position: "top",
                });
            }
        } finally {
            setOauthLoading(null);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-black" edges={["top", "bottom"]}>
            {/* Animated Background Bubbles */}
            <View className="absolute inset-0 overflow-hidden">
                <Animated.View
                    style={{
                        position: "absolute",
                        top: "15%",
                        right: "10%",
                        width: 180,
                        height: 180,
                        borderRadius: 90,
                        backgroundColor: "#1DB954",
                        opacity: bubble1.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.08, 0.18],
                        }),
                        transform: [
                            {
                                scale: bubble1.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [1, 1.3],
                                }),
                            },
                            {
                                translateY: bubble1.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [0, -40],
                                }),
                            },
                        ],
                    }}
                />
                <Animated.View
                    style={{
                        position: "absolute",
                        bottom: "25%",
                        left: "-5%",
                        width: 220,
                        height: 220,
                        borderRadius: 110,
                        backgroundColor: "#4285F4",
                        opacity: bubble2.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.1, 0.2],
                        }),
                        transform: [
                            {
                                scale: bubble2.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [1, 1.4],
                                }),
                            },
                        ],
                    }}
                />
                <Animated.View
                    style={{
                        position: "absolute",
                        top: "45%",
                        left: "15%",
                        width: 120,
                        height: 120,
                        borderRadius: 60,
                        backgroundColor: "#1877F2",
                        opacity: bubble3.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.06, 0.14],
                        }),
                        transform: [
                            {
                                translateX: bubble3.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [0, 30],
                                }),
                            },
                        ],
                    }}
                />
                <Animated.View
                    style={{
                        position: "absolute",
                        top: "5%",
                        left: "5%",
                        width: 90,
                        height: 90,
                        borderRadius: 45,
                        backgroundColor: "#1DB954",
                        opacity: bubble4.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.05, 0.12],
                        }),
                        transform: [
                            {
                                scale: bubble4.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [1, 1.5],
                                }),
                            },
                        ],
                    }}
                />
            </View>

            <Animated.View
                className="flex-1 justify-between px-8 py-12"
                style={{
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }],
                }}
            >
                {/* Logo và Slogan */}
                <View className="flex-1 justify-center items-center">
                    <View className="flex-row items-center mb-4">
                        <Text className="text-white text-6xl font-bold">
                            Musico
                        </Text>
                        <View className="flex-row ml-2">
                            <View className="w-3 h-3 rounded-full bg-green-500 mr-1" />
                            <View className="w-3 h-3 rounded-full bg-green-500" />
                        </View>
                    </View>
                    <Text className="text-gray-400 text-lg tracking-wide">
                        Cứ tiếp tục rung động nhé
                    </Text>
                </View>

                {/* Buttons */}
                <View className="gap-4">
                    {/* Sign up Button */}
                    <TouchableOpacity
                        onPress={() => router.push("/auth/register")}
                        className="bg-white rounded-full py-4 items-center"
                        activeOpacity={0.8}
                        style={{
                            shadowColor: "#fff",
                            shadowOffset: { width: 0, height: 8 },
                            shadowOpacity: 0.3,
                            shadowRadius: 12,
                            elevation: 8,
                        }}
                    >
                        <Text className="text-black font-bold text-lg">
                            Đăng ký
                        </Text>
                    </TouchableOpacity>

                    {/* Continue with Google */}
                    <TouchableOpacity
                        onPress={handleGoogleLogin}
                        disabled={oauthLoading !== null}
                        className="bg-white rounded-full py-4 items-center flex-row justify-center"
                        activeOpacity={0.8}
                        style={{
                            shadowColor: "#4285F4",
                            shadowOffset: { width: 0, height: 6 },
                            shadowOpacity: 0.3,
                            shadowRadius: 10,
                            elevation: 6,
                        }}
                    >
                        {oauthLoading === "google" ? (
                            <ActivityIndicator color="#4285F4" />
                        ) : (
                            <>
                                <Ionicons
                                    name="logo-google"
                                    size={22}
                                    color="#4285F4"
                                />
                                <Text className="text-neutral-800 font-semibold text-lg ml-3">
                                    Tiếp tục với Google
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>

                    {/* Continue with Facebook */}
                    <TouchableOpacity
                        onPress={handleFacebookLogin}
                        disabled={oauthLoading !== null}
                        className="bg-white rounded-full py-4 items-center flex-row justify-center"
                        activeOpacity={0.8}
                        style={{
                            shadowColor: "#1877F2",
                            shadowOffset: { width: 0, height: 6 },
                            shadowOpacity: 0.3,
                            shadowRadius: 10,
                            elevation: 6,
                        }}
                    >
                        {oauthLoading === "facebook" ? (
                            <ActivityIndicator color="#1877F2" />
                        ) : (
                            <>
                                <Ionicons
                                    name="logo-facebook"
                                    size={22}
                                    color="#1877F2"
                                />
                                <Text className="text-neutral-800 font-semibold text-lg ml-3">
                                    Tiếp tục với Facebook
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => router.push("/auth/login")}
                    >
                        <Text className="text-white text-center font-bold text-lg mt-2">
                            Đăng nhập
                        </Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>
            <Toast />
        </SafeAreaView>
    );
}
