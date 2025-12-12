import { Ionicons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

interface TrackItemProps {
    item: any;
    isSelected: boolean;
    onToggle: (id: string) => void;
}

export const TrackItem = React.memo(
    ({ item, isSelected, onToggle }: TrackItemProps) => {
        const imageUrl = useMemo(
            () =>
                item.album?.images?.[0]?.url || "https://picsum.photos/200/200",
            [item],
        );

        const artistNames = useMemo(
            () => item.artists?.map((a: any) => a.name).join(", ") || "",
            [item],
        );

        return (
            <TouchableOpacity
                onPress={() => onToggle(item.id)}
                activeOpacity={0.7}
                className={[
                    "flex-row items-center p-3 mb-2 rounded-lg",
                    isSelected
                        ? "bg-[#1a3a1a] border-2 border-[#1DB954]"
                        : "bg-[#1a1a1a]",
                ].join(" ")}
            >
                <Image
                    source={{ uri: imageUrl }}
                    className="w-[50px] h-[50px] rounded-md"
                />

                <View className="flex-1 ml-3">
                    <Text
                        numberOfLines={1}
                        className="text-white text-[15px] font-semibold"
                    >
                        {item.name}
                    </Text>

                    <Text
                        numberOfLines={1}
                        className="text-[#999] text-[13px] mt-[2px]"
                    >
                        {artistNames}
                    </Text>
                </View>

                <View
                    className={[
                        "w-6 h-6 rounded-full border-2 justify-center items-center",
                        isSelected
                            ? "border-[#1DB954] bg-[#1DB954]"
                            : "border-[#666]",
                    ].join(" ")}
                >
                    {isSelected && (
                        <Ionicons name="checkmark" size={16} color="white" />
                    )}
                </View>
            </TouchableOpacity>
        );
    },
);

TrackItem.displayName = "TrackItem";
