export interface SearchParams {
    q: string; // từ khóa
    type: string; // "track,artist,album"
    limit?: number; // giới hạn
    offset?: number;
    market?: string; // quốc gia
}

export type SearchHistoryType = "text" | "artist" | "track" | "playlist";

export interface SearchHistoryItem {
    name: string;
    image?: string;
    type: SearchHistoryType;
    id?: string;
}

export interface UseSearchHistoryReturn {
    history: SearchHistoryItem[];
    addHistory: (item: SearchHistoryItem) => void;
    removeHistoryItem: (name: string) => void;
    clearHistory: () => void;
}
