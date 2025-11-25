import { LyricLine } from "@/types/player";
import { useEffect, useRef, useState } from "react";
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

    useEffect(() => {
        if (!lyrics || lyrics.length === 0) return;

        // Find the current lyric line based on position
        let activeIndex = -1;
        for (let i = 0; i < lyrics.length; i++) {
            if (currentPosition >= lyrics[i].time) {
                activeIndex = i;
            } else {
                break;
            }
        }

        if (activeIndex !== currentLineIndex) {
            setCurrentLineIndex(activeIndex);

            // Auto-scroll to current line
            if (activeIndex >= 0 && scrollViewRef.current) {
                scrollViewRef.current.scrollTo({
                    y: activeIndex * 60, // Approximate line height
                    animated: true,
                });
            }
        }
    }, [currentPosition, lyrics, currentLineIndex]);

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
            contentContainerStyle={{
                paddingHorizontal: 32,
                paddingTop: 60,
                paddingBottom: 120,
            }}
        >
            {lyrics.map((line, index) => {
                const isActive = index === currentLineIndex;
                const isPast = index < currentLineIndex;

                return (
                    <View key={index} className="mb-8">
                        <Text
                            className={`leading-8 text-center ${
                                isActive
                                    ? "text-white font-bold text-2xl"
                                    : isPast
                                      ? "text-white/30 text-base"
                                      : "text-white/50 text-base"
                            }`}
                        >
                            {line.text || " "}
                        </Text>
                    </View>
                );
            })}
        </ScrollView>
    );
}
