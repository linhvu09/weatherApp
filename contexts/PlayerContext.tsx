import { lyricsService } from "@/services/lyrics";
import type { PlayerState, Track } from "@/types/player";
import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from "expo-av";
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";
import { Alert } from "react-native";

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
    const [volume] = useState(1);
    const [repeat, setRepeat] = useState<"off" | "track" | "context">("off");
    const [shuffle, setShuffle] = useState(false);
    const [sound, setSound] = useState<Audio.Sound | null>(null);

    const queueRef = useRef<Track[]>([]);
    const playTrackRef = useRef<
        ((track: Track, autoPlay?: boolean) => void) | null
    >(null);

    useEffect(() => {
        queueRef.current = queue;
    }, [queue]);

    const playTrack = useCallback(
        async (track: Track | null, autoPlay: boolean = true) => {
            try {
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

                setCurrentTrack(track);
                setPosition(0);
                setDuration(track.duration_ms);

                (async () => {
                    try {
                        const lyrics = await lyricsService.getLyricsByTrackId(
                            track.id,
                            track.name,
                            track.artists.map((a) => a.name).join(", "),
                            track.album.name,
                            track.duration_ms,
                        );
                        if (lyrics?.length) {
                            setCurrentTrack((prev) =>
                                prev?.id === track.id
                                    ? { ...prev, lyrics }
                                    : prev,
                            );
                        }
                    } catch {}
                })();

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
                    (status) => {
                        if (status.isLoaded && status.didJustFinish) {
                            if (queueRef.current.length > 0) {
                                const nextTrack = queueRef.current[0];
                                setQueue((prev) => prev.slice(1));
                                playTrackRef.current?.(nextTrack, true);
                            } else {
                                setIsPlaying(false);
                            }
                        }
                    },
                );

                if (autoPlay) {
                    await newSound.playAsync();
                    setIsPlaying(true);
                } else {
                    setIsPlaying(false);
                }

                setSound(newSound);
            } catch (e) {
                console.error("playTrack error", e);
            }
        },
        [sound],
    );

    useEffect(() => {
        playTrackRef.current = playTrack as any;
    }, [playTrack]);

    useEffect(() => {
        let interval: any = null;
        if (sound && isPlaying) {
            interval = setInterval(async () => {
                try {
                    const status = await sound.getStatusAsync();
                    if (status.isLoaded) {
                        setPosition(status.positionMillis);
                        setDuration(status.durationMillis || 0);
                    }
                } catch (error) {
                    console.error("getStatus error", error);
                }
            }, 500);
        }
        return () => interval && clearInterval(interval);
    }, [sound, isPlaying]);

    const clearPlayer = useCallback(async () => {
        try {
            if (sound) {
                await sound.unloadAsync();
                setSound(null);
            }
            setCurrentTrack(null);
            setIsPlaying(false);
            setPosition(0);
            setDuration(0);
            setQueue([]);
        } catch (e) {
            console.error("clearPlayer error", e);
        }
    }, [sound]);

    const togglePlayPause = useCallback(async () => {
        if (!sound) return;
        try {
            if (isPlaying) {
                await sound.pauseAsync();
                setIsPlaying(false);
            } else {
                await sound.playAsync();
                setIsPlaying(true);
            }
        } catch (e) {
            console.error("togglePlayPause error", e);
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
        if (position > 3000) setPosition(0);
    }, [position]);

    const seekTo = useCallback(
        async (pos: number) => {
            if (!sound) return;
            try {
                await sound.setPositionAsync(pos);
                setPosition(pos);
            } catch (e) {
                console.error("seek error", e);
            }
        },
        [sound],
    );

    const addToQueue = useCallback((track: Track) => {
        setQueue((prev) => {
            const exists = prev.some((t) => t.id === track.id);
            if (exists) {
                setTimeout(() => {
                    Alert.alert(
                        "Đã có trong hàng đợi",
                        `"${track.name}" đã có trong hàng đợi rồi`,
                    );
                }, 100);
                return prev;
            }
            return [...prev, track];
        });
    }, []);

    const addMultipleToQueue = useCallback((tracks: Track[]) => {
        setQueue((prev) => {
            const newTracks = tracks.filter(
                (track) => !prev.some((t) => t.id === track.id),
            );
            const duplicateCount = tracks.length - newTracks.length;
            if (duplicateCount > 0) {
                setTimeout(() => {
                    Alert.alert(
                        "Thông báo",
                        `Đã thêm ${newTracks.length} bài. ${duplicateCount} bài đã có trong hàng đợi`,
                    );
                }, 100);
            }
            return [...prev, ...newTracks];
        });
    }, []);

    const removeFromQueue = useCallback((trackId: string) => {
        setQueue((prev) => prev.filter((t) => t.id !== trackId));
    }, []);

    const toggleShuffle = useCallback(() => setShuffle((prev) => !prev), []);

    const toggleRepeat = useCallback(() => {
        setRepeat((prev) =>
            prev === "off" ? "context" : prev === "context" ? "track" : "off",
        );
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
