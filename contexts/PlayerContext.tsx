import { lyricsService } from "@/services/lyrics";
import type { PlayerState, Track } from "@/types/player";
import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from "expo-av";
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";

interface PlayerContextValue extends PlayerState {
    playTrack: (track: Track | null, autoPlay?: boolean) => void;
    togglePlayPause: () => void;
    playNext: () => void;
    playPrevious: () => void;
    seekTo: (position: number) => void;
    addToQueue: (track: Track) => void;
    addMultipleToQueue: (tracks: Track[]) => void;
    removeFromQueue: (trackId: string) => void;
    toggleShuffle: () => void;
    toggleRepeat: () => void;
    clearPlayer: () => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
    const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [position, setPosition] = useState(0);
    const [duration, setDuration] = useState(0);
    const [queue, setQueue] = useState<Track[]>([]);
    const [volume, setVolume] = useState(1);
    const [repeat, setRepeat] = useState<"off" | "track" | "context">("off");
    const [shuffle, setShuffle] = useState(false);
    const [sound, setSound] = useState<Audio.Sound | null>(null);

    const playTrack = useCallback(
        async (track: Track | null, autoPlay: boolean = true) => {
            if (sound) {
                await sound.unloadAsync();
                setSound(null);
            }
            if (!track) {
                setCurrentTrack(null);
                setIsPlaying(false);
                setPosition(0);
                setDuration(0);
                setQueue([]);
                return;
            }

            // Set track info ngay cả khi không có preview_url
            setCurrentTrack(track);
            setPosition(0);
            setDuration(track.duration_ms);

            // Fetch lyrics in background
            (async () => {
                try {
                    const lyrics = await lyricsService.getLyricsByTrackId(
                        track.id,
                        track.name,
                        track.artists.map((a) => a.name).join(", "),
                        track.album.name,
                        track.duration_ms,
                    );

                    if (lyrics && lyrics.length > 0) {
                        setCurrentTrack((prev) =>
                            prev?.id === track.id ? { ...prev, lyrics } : prev,
                        );
                    }
                } catch {
                    // Silently fail - lyrics are optional
                }
            })();

            // Chỉ phát audio nếu có preview_url VÀ autoPlay = true
            if (!track.preview_url) {
                setIsPlaying(false);
                return;
            }

            await Audio.setAudioModeAsync({
                allowsRecordingIOS: false,
                staysActiveInBackground: false,
                playsInSilentModeIOS: true,
                shouldDuckAndroid: true,
                interruptionModeIOS: InterruptionModeIOS.DoNotMix,
                interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
                playThroughEarpieceAndroid: false,
            });

            const { sound: newSound } = await Audio.Sound.createAsync(
                { uri: track.preview_url },
                { shouldPlay: autoPlay },
            );

            if (autoPlay) {
                await newSound.playAsync();
                setIsPlaying(true);
            } else {
                setIsPlaying(false);
            }

            setSound(newSound);
        },
        [sound],
    );

    // Cập nhật position theo thời gian thực
    useEffect(() => {
        let interval: any = null;

        if (sound && isPlaying) {
            interval = setInterval(async () => {
                try {
                    const status = await sound.getStatusAsync();
                    if (status.isLoaded) {
                        setPosition(status.positionMillis);
                        setDuration(status.durationMillis || 0);

                        // Tự động chuyển bài khi hết
                        if (status.didJustFinish) {
                            if (queue.length > 0) {
                                const nextTrack = queue[0];
                                setQueue((prev) => prev.slice(1));
                                playTrack(nextTrack);
                            }
                        }
                    }
                } catch (error) {
                    console.error("Error getting sound status:", error);
                }
            }, 500); // Cập nhật mỗi 500ms
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [sound, isPlaying, queue, playTrack]);

    const clearPlayer = useCallback(async () => {
        if (sound) {
            await sound.unloadAsync();
            setSound(null);
        }
        setCurrentTrack(null);
        setIsPlaying(false);
        setPosition(0);
        setDuration(0);
        setQueue([]);
    }, [sound]);

    const togglePlayPause = useCallback(async () => {
        if (!sound) return;
        if (isPlaying) {
            await sound.pauseAsync();
            setIsPlaying(false);
        } else {
            await sound.playAsync();
            setIsPlaying(true);
        }
    }, [sound, isPlaying]);

    const playNext = useCallback(() => {
        if (queue.length > 0) {
            const nextTrack = queue[0];
            setQueue((prev) => prev.slice(1));
            playTrack(nextTrack);
        }
    }, [queue, playTrack]);

    const playPrevious = useCallback(() => {
        if (position > 3000) {
            setPosition(0);
        }
    }, [position]);

    const seekTo = useCallback(
        async (pos: number) => {
            if (sound) {
                try {
                    await sound.setPositionAsync(pos);
                    setPosition(pos);
                } catch (error) {
                    console.error("Error seeking:", error);
                }
            }
        },
        [sound],
    );

    const addToQueue = useCallback((track: Track) => {
        console.log("➕ Add to queue:", track.name);
        setQueue((prev) => [...prev, track]);
    }, []);

    const addMultipleToQueue = useCallback((tracks: Track[]) => {
        console.log("➕ Add multiple to queue:", tracks.length, "tracks");
        setQueue((prev) => [...prev, ...tracks]);
    }, []);

    const removeFromQueue = useCallback((trackId: string) => {
        setQueue((prev) => prev.filter((t) => t.id !== trackId));
    }, []);

    const toggleShuffle = useCallback(() => {
        setShuffle((prev) => !prev);
    }, []);

    const toggleRepeat = useCallback(() => {
        setRepeat((prev) => {
            if (prev === "off") return "context";
            if (prev === "context") return "track";
            return "off";
        });
    }, []);

    return (
        <PlayerContext.Provider
            value={{
                currentTrack,
                isPlaying,
                position,
                duration,
                queue,
                volume,
                repeat,
                shuffle,
                playTrack,
                togglePlayPause,
                playNext,
                playPrevious,
                seekTo,
                addToQueue,
                addMultipleToQueue,
                removeFromQueue,
                toggleShuffle,
                toggleRepeat,
                clearPlayer,
            }}
        >
            {children}
        </PlayerContext.Provider>
    );
}

export function usePlayer() {
    const context = useContext(PlayerContext);
    if (!context) {
        throw new Error("usePlayer phải dùng trong PlayerProvider");
    }
    return context;
}
