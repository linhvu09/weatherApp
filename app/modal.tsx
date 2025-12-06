import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import { Link } from "expo-router";

export default function ModalScreen() {
    return (
        <ThemedView className="flex-1 items-center justify-center p-5">
            <ThemedText type="title">This is a modal</ThemedText>

            <Link href="/auth/register" dismissTo className="mt-4 py-4">
                <ThemedText type="link">Go to home screen</ThemedText>
            </Link>
        </ThemedView>
    );
}
