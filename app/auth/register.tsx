import { authService } from "@/services";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

export default function RegisterScreen() {
    const router = useRouter();
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [displayName, setDisplayName] = useState("");
    const [loading, setLoading] = useState(false);
    const [oauthLoading, setOauthLoading] = useState<
        "google" | "facebook" | null
    >(null);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const bubble1 = useRef(new Animated.Value(0)).current;
    const bubble2 = useRef(new Animated.Value(0)).current;
    const bubble3 = useRef(new Animated.Value(0)).current;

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
    }, []);

    const handleRegister = async () => {
        if (!username || !password) {
            Toast.show({
                type: "error",
                text1: "Lỗi",
                text2: "Vui lòng nhập tên đăng nhập và mật khẩu",
                position: "top",
            });
            return;
        }

        if (password.length < 6) {
            Toast.show({
                type: "error",
                text1: "Lỗi",
                text2: "Mật khẩu phải có ít nhất 6 ký tự",
                position: "top",
            });
            return;
        }

        try {
            setLoading(true);
            const { user } = await authService.register({
                username,
                password,
                email: email || undefined,
                displayName: displayName || undefined,
            });

            Toast.show({
                type: "success",
                text1: "Đăng ký thành công",
                text2: `Chào mừng ${user.displayName || user.username}!`,
                position: "top",
                visibilityTime: 2000,
            });

            setTimeout(() => {
                router.replace("/(tabs)/home");
            }, 500);
        } catch (error: any) {
            Toast.show({
                type: "error",
                text1: "Đăng ký thất bại",
                text2: error.message || "Đã có lỗi xảy ra",
                position: "top",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignup = async () => {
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
                    text1: "Đăng ký Google thất bại",
                    text2: error.message || "Đã có lỗi xảy ra",
                    position: "top",
                });
            }
        } finally {
            setOauthLoading(null);
        }
    };

    const handleFacebookSignup = async () => {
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
                    text1: "Đăng ký Facebook thất bại",
                    text2: error.message || "Đã có lỗi xảy ra",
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
                        top: "10%",
                        right: "10%",
                        width: 200,
                        height: 200,
                        borderRadius: 100,
                        backgroundColor: "#1DB954",
                        opacity: bubble1.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.05, 0.15],
                        }),
                        transform: [
                            {
                                scale: bubble1.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [1, 1.2],
                                }),
                            },
                            {
                                translateY: bubble1.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [0, -30],
                                }),
                            },
                        ],
                    }}
                />
                <Animated.View
                    style={{
                        position: "absolute",
                        bottom: "20%",
                        left: "5%",
                        width: 150,
                        height: 150,
                        borderRadius: 75,
                        backgroundColor: "#4285F4",
                        opacity: bubble2.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.08, 0.18],
                        }),
                        transform: [
                            {
                                scale: bubble2.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [1, 1.3],
                                }),
                            },
                        ],
                    }}
                />
                <Animated.View
                    style={{
                        position: "absolute",
                        top: "40%",
                        left: "20%",
                        width: 100,
                        height: 100,
                        borderRadius: 50,
                        backgroundColor: "#1877F2",
                        opacity: bubble3.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.06, 0.12],
                        }),
                        transform: [
                            {
                                translateX: bubble3.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [0, 20],
                                }),
                            },
                        ],
                    }}
                />
            </View>

            <KeyboardAvoidingView
                className="flex-1"
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <ScrollView
                        className="flex-1 px-8"
                        contentContainerStyle={{ flexGrow: 1 }}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        <Animated.View
                            className="flex-1 justify-center py-8"
                            style={{
                                opacity: fadeAnim,
                                transform: [{ translateY: slideAnim }],
                            }}
                        >
                            {/* Back Button */}
                            <TouchableOpacity
                                onPress={() => router.push("/auth/welcome")}
                                className="mb-8"
                                style={{
                                    shadowColor: "#fff",
                                    shadowOffset: { width: 0, height: 2 },
                                    shadowOpacity: 0.1,
                                    shadowRadius: 4,
                                }}
                            >
                                <Ionicons
                                    name="chevron-back"
                                    size={32}
                                    color="#fff"
                                />
                            </TouchableOpacity>

                            <Text className="text-white text-4xl font-bold mb-2">
                                Đăng ký
                            </Text>
                            <Text className="text-gray-400 text-base mb-10">
                                Tạo tài khoản để bắt đầu 🎵
                            </Text>

                            <TextInput
                                placeholder="Tên đăng nhập *"
                                placeholderTextColor="#666"
                                value={username}
                                onChangeText={setUsername}
                                autoCapitalize="none"
                                returnKeyType="next"
                                className="bg-neutral-900 text-white rounded-2xl px-5 py-4 mb-4 text-base border border-neutral-800"
                                style={{
                                    shadowColor: "#1DB954",
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.1,
                                    shadowRadius: 8,
                                    elevation: 5,
                                }}
                            />

                            <TextInput
                                placeholder="Email (tùy chọn)"
                                placeholderTextColor="#666"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                returnKeyType="next"
                                className="bg-neutral-900 text-white rounded-2xl px-5 py-4 mb-4 text-base border border-neutral-800"
                                style={{
                                    shadowColor: "#1DB954",
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.1,
                                    shadowRadius: 8,
                                    elevation: 5,
                                }}
                            />

                            <TextInput
                                placeholder="Tên hiển thị (tùy chọn)"
                                placeholderTextColor="#666"
                                value={displayName}
                                onChangeText={setDisplayName}
                                returnKeyType="next"
                                className="bg-neutral-900 text-white rounded-2xl px-5 py-4 mb-4 text-base border border-neutral-800"
                                style={{
                                    shadowColor: "#1DB954",
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.1,
                                    shadowRadius: 8,
                                    elevation: 5,
                                }}
                            />

                            <TextInput
                                placeholder="Mật khẩu *"
                                placeholderTextColor="#666"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                                returnKeyType="done"
                                onSubmitEditing={handleRegister}
                                className="bg-neutral-900 text-white rounded-2xl px-5 py-4 mb-6 text-base border border-neutral-800"
                                style={{
                                    shadowColor: "#1DB954",
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.1,
                                    shadowRadius: 8,
                                    elevation: 5,
                                }}
                            />

                            <TouchableOpacity
                                onPress={handleRegister}
                                disabled={loading}
                                className="bg-white rounded-full py-4 items-center mb-6"
                                activeOpacity={0.8}
                                style={{
                                    shadowColor: "#fff",
                                    shadowOffset: { width: 0, height: 8 },
                                    shadowOpacity: 0.3,
                                    shadowRadius: 12,
                                    elevation: 8,
                                }}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#000" />
                                ) : (
                                    <Text className="text-black font-bold text-lg">
                                        Đăng ký
                                    </Text>
                                )}
                            </TouchableOpacity>

                            {/* Divider */}
                            <View className="flex-row items-center my-8">
                                <View className="flex-1 h-[1px] bg-neutral-800" />
                                <Text className="text-gray-500 mx-4 text-sm">
                                    hoặc tiếp tục với
                                </Text>
                                <View className="flex-1 h-[1px] bg-neutral-800" />
                            </View>

                            <View className="flex-row gap-4 mb-8">
                                <TouchableOpacity
                                    onPress={handleGoogleSignup}
                                    disabled={oauthLoading !== null}
                                    className="flex-1 bg-white rounded-2xl py-4 items-center justify-center"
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
                                        <View className="flex-row items-center gap-2">
                                            <Ionicons
                                                name="logo-google"
                                                size={24}
                                                color="#4285F4"
                                            />
                                            <Text className="text-neutral-800 font-semibold text-base">
                                                Google
                                            </Text>
                                        </View>
                                    )}
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={handleFacebookSignup}
                                    disabled={oauthLoading !== null}
                                    className="flex-1 bg-white rounded-2xl py-4 items-center justify-center"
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
                                        <View className="flex-row items-center gap-2">
                                            <Ionicons
                                                name="logo-facebook"
                                                size={24}
                                                color="#1877F2"
                                            />
                                            <Text className="text-neutral-800 font-semibold text-base">
                                                Facebook
                                            </Text>
                                        </View>
                                    )}
                                </TouchableOpacity>
                            </View>

                            <TouchableOpacity onPress={() => router.back()}>
                                <Text className="text-gray-400 text-center text-base">
                                    Đã có tài khoản?{" "}
                                    <Text className="text-white font-bold">
                                        Đăng nhập
                                    </Text>
                                </Text>
                            </TouchableOpacity>
                        </Animated.View>
                    </ScrollView>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
            <Toast />
        </SafeAreaView>
    );
}
