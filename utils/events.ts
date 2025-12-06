import { EventEmitter } from "events";

class AppEventEmitter extends EventEmitter {}

export const appEvents = new AppEventEmitter();

export const APP_EVENTS = {
    RECENTLY_PLAYED_UPDATED: "recently_played_updated",
    LIKED_SONGS_UPDATED: "liked_songs_updated",
    PLAYLIST_UPDATED: "playlist_updated",
} as const;
