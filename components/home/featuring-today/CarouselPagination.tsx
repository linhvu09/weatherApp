import { View } from "react-native";

interface CarouselPaginationProps {
    dataLength: number;
    currentIndex: number;
}

export function CarouselPagination({
    dataLength,
    currentIndex,
}: CarouselPaginationProps) {
    const realIndex = currentIndex % dataLength;
    return (
        <View className="flex-row justify-center mt-4">
            {Array.from({ length: dataLength }).map((_, index) => (
                <View
                    key={index}
                    className={`w-2 h-2 rounded-full mx-1 ${index === realIndex ? "bg-white" : "bg-gray-600"}`}
                />
            ))}
        </View>
    );
}
