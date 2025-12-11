import { memo } from "react";
import { View } from "react-native";

export const PageIndicator = memo(
    ({ currentPage }: { currentPage: number }) => (
        <View className="flex-row items-center justify-center mt-4 gap-2">
            <View
                className={`w-2 h-2 rounded-full ${
                    currentPage === 0 ? "bg-white" : "bg-white/30"
                }`}
            />
            <View
                className={`w-2 h-2 rounded-full ${
                    currentPage === 1 ? "bg-white" : "bg-white/30"
                }`}
            />
        </View>
    ),
);

PageIndicator.displayName = "PageIndicator";
