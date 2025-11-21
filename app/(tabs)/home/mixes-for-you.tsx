import { useRouter } from "expo-router";
import React from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";

interface MixData {
    id: number;
    title: string;
    artists: string;
    imageUrl: string;
    playlistId: string;
}

const mixesData: MixData[] = [
    {
        id: 1,
        title: "Mix 1",
        artists: "Calvin Harris, Martin Garrix, Dewain Whi...",
        imageUrl: "https://picsum.photos/seed/mix1/200/200",
        playlistId: "6jdTMw4K4W55JdRzzrxgei",
    },
    {
        id: 2,
        title: "Mix 2",
        artists: "A R Rahman, Harris Jeyaraj, Yuvan Sha...",
        imageUrl: "https://picsum.photos/seed/mix2/200/200",
        playlistId: "6jdTMw4K4W55JdRzzrxgei",
    },
    {
        id: 3,
        title: "Mix 3",
        artists: "Maroon 5, Imagine Dragons, C...",
        imageUrl: "https://picsum.photos/seed/mix3/200/200",
        playlistId: "6jdTMw4K4W55JdRzzrxgei",
    },
    {
        id: 4,
        title: "Mix 4",
        artists: "The Weekend, Dua Lipa, Doja Cat...",
        imageUrl: "https://picsum.photos/seed/mix4/200/200",
        playlistId: "6jdTMw4K4W55JdRzzrxgei",
    },
];

function MixItem({ mix }: { mix: MixData }) {
    const router = useRouter();

    const handlePress = () => {
        router.push({
            pathname: `/(tabs)/home/playlist/${mix.id}` as any,
            params: {
                albumTitle: mix.title,
                subtitle: "Mix for You",
                image: mix.imageUrl,
                playlistId: mix.playlistId,
            },
        });
    };

    return (
        <TouchableOpacity
            key={mix.id}
            className="mr-3 w-40"
            activeOpacity={0.6}
            onPress={handlePress}
        >
            <View className="w-full aspect-square rounded-lg overflow-hidden mb-2">
                <Image
                    source={{ uri: mix.imageUrl }}
                    className="w-full h-full"
                    resizeMode="cover"
                />

                <View className="absolute bottom-2 left-1 bg-black/70 px-2 py-0.5 rounded">
                    <Text className="text-white text-xs font-semibold">
                        {mix.title}
                    </Text>
                </View>
            </View>

            <Text className="text-gray-300 text-sm" numberOfLines={2}>
                {mix.artists}
            </Text>
        </TouchableOpacity>
    );
}

export default function MixesForYou() {
    return (
        <View className="flex-1 bg-transparent pl-2">
            <Text className="text-gray-200 text-3xl mb-4 pl-4">
                Mixes for you
            </Text>

            <ScrollView
                horizontal={true}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingLeft: 16 }}
            >
                {mixesData.map((mix) => (
                    <MixItem key={mix.id} mix={mix} />
                ))}
            </ScrollView>
        </View>
    );
}
