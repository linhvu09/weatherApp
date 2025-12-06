import { LyricLine } from "@/types/player";
import { useEffect, useMemo, useRef, useState } from "react";
import { ScrollView, Text, View } from "react-native";

interface LyricsViewProps {
    lyrics: LyricLine[];
    currentPosition: number;
}

export default function LyricsView({
    lyrics,
    currentPosition,
}: LyricsViewProps) {
    const scrollViewRef = useRef<ScrollView>(null);
    const [currentLineIndex, setCurrentLineIndex] = useState(-1);

    // Tính index hiện tại nhanh hơn (dùng binary search nếu cần)
    const activeIndex = useMemo(() => {
        if (!lyrics || lyrics.length === 0) return -1;

        let idx = -1;
        for (let i = 0; i < lyrics.length; i++) {
            if (currentPosition >= lyrics[i].time) idx = i;
            else break;
        }
        return idx;
    }, [currentPosition, lyrics]);

    // Scroll mượt, không nhảy gấp
    useEffect(() => {
        if (activeIndex === -1 || activeIndex === currentLineIndex) return;

        setCurrentLineIndex(activeIndex);

        if (scrollViewRef.current) {
            scrollViewRef.current.scrollTo({
                y: activeIndex * 50,
                animated: true,
            });
        }
    }, [activeIndex, currentLineIndex]);

    if (!lyrics || lyrics.length === 0) {
        return (
            <View className="flex-1 items-center justify-center px-8">
                <Text className="text-white/40 text-center text-base">
                    Lời bài hát không khả dụng
                </Text>
            </View>
        );
    }

    return (
        <ScrollView
            ref={scrollViewRef}
            className="flex-1"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.container}
        >
            {lyrics.map((line, index) => {
                const isActive = index === currentLineIndex;
                const isPast = index < currentLineIndex;

                let textStyle = "text-white/50 text-base";
                if (isPast) textStyle = "text-white/30 text-base";
                if (isActive) textStyle = "text-white font-bold text-2xl";

                return (
                    <View key={index} className="mb-8">
                        <Text className={`leading-8 text-center ${textStyle}`}>
                            {line.text || " "}
                        </Text>
                    </View>
                );
            })}
        </ScrollView>
    );
}

const styles = {
    container: {
        paddingHorizontal: 32,
        paddingTop: 60,
        paddingBottom: 120,
    },
};
