import { useState } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ArtistsYouFollow from "./artists-you-follow";
import CategorySelector from "./categorySelector";
import FeaturingToday from "./featuring-today";
import GreetingHeader from "./layout/header";
import NewRealeases from "./new-realeases";
import RecentlyPlayed from "./recently-played";
import RecommendedSongs from "./recommended-songs";
import TopPlaylists from "./top-playlists";

export default function HomeScreen() {
    const [activeCategory, setActiveCategory] = useState("Dành cho bạn");

    const isForYou = activeCategory === "Dành cho bạn";
    const categoriesWithRecommended = [
        "Thư giãn",
        "Tập luyện",
        "Du lịch",
        "Tập trung",
        "Ngủ",
        "Tiệc tùng",
    ];
    const isRecommendedCategory =
        categoriesWithRecommended.includes(activeCategory);

    return (
        <SafeAreaView className="flex-1 bg-[#080808]" edges={["top"]}>
            <GreetingHeader />

            <View className="bg-[#080808] border-b border-gray-800/30">
                <CategorySelector
                    activeCategory={activeCategory}
                    onCategoryChange={setActiveCategory}
                />
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                removeClippedSubviews={false}
            >
                {isForYou && (
                    <>
                        <FeaturingToday />
                        <RecentlyPlayed />
                        <NewRealeases />
                        <ArtistsYouFollow />
                        <TopPlaylists />
                    </>
                )}

                {isRecommendedCategory && (
                    <RecommendedSongs category={activeCategory} />
                )}

                <View className="h-32" />
            </ScrollView>
        </SafeAreaView>
    );
}
