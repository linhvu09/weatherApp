import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "search_history";

export interface SearchHistoryItem {
    name: string;
    image?: string;
    type: "text" | "artist" | "track";
    id?: string;
}

export function useSearchHistory() {
    const [history, setHistory] = useState<SearchHistoryItem[]>([]);

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = useCallback(async () => {
        try {
            const raw = await AsyncStorage.getItem(STORAGE_KEY);
            if (!raw) return;

            const parsed = JSON.parse(raw);

            // Trường hợp dữ liệu cũ dạng string[]
            if (Array.isArray(parsed) && typeof parsed[0] === "string") {
                const migrated: SearchHistoryItem[] = parsed.map((name) => ({
                    name,
                    type: "text",
                }));

                setHistory(migrated);
                await AsyncStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(migrated),
                );
                return;
            }

            // Dữ liệu mới
            if (Array.isArray(parsed)) {
                setHistory(parsed);
            }
        } catch (err) {
            console.warn("Lỗi khi đọc SearchHistory:", err);
        }
    }, []);

    const addHistory = useCallback(
        async (item: string | SearchHistoryItem) => {
            const entry: SearchHistoryItem =
                typeof item === "string" ? { name: item, type: "text" } : item;

            if (!entry.name.trim()) return;

            // So sánh đầy đủ: name, type và id để tránh duplicate
            const updated = [
                entry,
                ...history.filter(
                    (h) =>
                        !(
                            h.name === entry.name &&
                            h.type === entry.type &&
                            h.id === entry.id
                        ),
                ),
            ].slice(0, 20);

            setHistory(updated);
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        },
        [history],
    );

    const removeHistoryItem = useCallback(
        async (name: string) => {
            const updated = history.filter((item) => item.name !== name);
            setHistory(updated);
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        },
        [history],
    );

    const clearHistory = useCallback(async () => {
        setHistory([]);
        await AsyncStorage.removeItem(STORAGE_KEY);
    }, []);

    return { history, addHistory, removeHistoryItem, clearHistory };
}
