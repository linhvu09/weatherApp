import { Ionicons } from "@expo/vector-icons";
import { memo } from "react";
import { TouchableOpacity } from "react-native";

interface Props {
    onPress: () => void;
    icon: keyof typeof Ionicons.glyphMap;
    size?: number;
    color?: string;
    className?: string;
}

const ControlButton = memo(
    ({
        onPress,
        icon,
        size = 24,
        color = "white",
        className = "items-center justify-center w-10 h-10",
    }: Props) => (
        <TouchableOpacity onPress={onPress} className={className}>
            <Ionicons name={icon} size={size} color={color} />
        </TouchableOpacity>
    ),
);

export default ControlButton;

ControlButton.displayName = "ControlButton";
