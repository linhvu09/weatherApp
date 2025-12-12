export interface Track {
    id: string;
    name: string;
    artists: {
        id: string;
        name: string;
    }[];
    album: {
        id: string;
        name: string;
        images: {
            url: string;
            height: number;
            width: number;
        }[];
    };
    duration_ms: number;
    preview_url?: string;
    uri: string;
    lyrics?: LyricLine[];
    sourceContext?: "search" | "playlist" | "album" | "library";
}

export interface LyricLine {
    time: number; // timestamp in milliseconds
    text: string;
}

export interface TrackMockData {
    _id: string;
    id: string;
    name: string;
    album: string;
    album_id: string;
    artists: string[]; // mảng string
    artist_ids: string[]; // mảng string
    preview_url: string;
    lyrics?: LyricLine[];
}

export interface PlayerState {
    currentTrack: Track | null;
    isPlaying: boolean;
    position: number;
    duration: number;
    queue: Track[];
    volume: number;
    repeat: "off" | "track" | "context";
    shuffle: boolean;
}

export interface LikedSong {
    _id: string;
    user: string;
    track: TrackMockData;
    addedAt: string;
    createdAt: string;
    updatedAt: string;
}

export interface RecentlyPlayedTrack {
    _id: string;
    track: {
        _id: string;
        name: string;
        artists: string[];
        preview_url: string;
        album?: {
            images: Array<{ url: string }>;
        };
    };
    playedAt: string;
}

// export interface LikedSongsContextType {
//     likedSongs: Track[];
//     isLiked: (trackId: string) => boolean;
//     toggleLike: (track: Track) => Promise<void>;
// }
