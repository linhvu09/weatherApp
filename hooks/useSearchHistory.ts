import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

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

    const loadHistory = async () => {
        const data = await AsyncStorage.getItem(STORAGE_KEY);
        if (data) {
            try {
                const parsed = JSON.parse(data);
                // Migrate old string[] to new format
                if (Array.isArray(parsed) && parsed.length > 0) {
                    if (typeof parsed[0] === "string") {
                        const migrated = parsed.map((item) => ({
                            name: item,
                            type: "text" as const,
                        }));
                        setHistory(migrated);
                        await AsyncStorage.setItem(
                            STORAGE_KEY,
                            JSON.stringify(migrated),
                        );
                    } else {
                        setHistory(parsed);
                    }
                }
            } catch (e) {
                console.error("Error loading history:", e);
            }
        }
    };

    const addHistory = async (item: string | SearchHistoryItem) => {
        const newItem: SearchHistoryItem =
            typeof item === "string" ? { name: item, type: "text" } : item;

        if (!newItem.name.trim()) return;

        const updated = [
            newItem,
            ...history.filter((h) => h.name !== newItem.name),
        ].slice(0, 20); // Limit to 20 items

        setHistory(updated);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    };

    const removeHistoryItem = async (name: string) => {
        const updated = history.filter((item) => item.name !== name);
        setHistory(updated);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    };

    const clearHistory = async () => {
        setHistory([]);
        await AsyncStorage.removeItem(STORAGE_KEY);
    };

    return { history, addHistory, removeHistoryItem, clearHistory };
}
