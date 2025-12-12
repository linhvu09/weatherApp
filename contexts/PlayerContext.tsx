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
    playTrack: (track: Track | null, autoPlay?: boolean) => Promise<void>;
    playTrackWithContext: (
        track: Track,
        context: Track[],
        autoPlay?: boolean,
    ) => void;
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
    playHistory: Track[];
    context: Track[];
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
    const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [position, setPosition] = useState(0);
    const [duration, setDuration] = useState(0);
    const [queue, setQueue] = useState<Track[]>([]);
    const [volume, setVolume] = useState(1);
    const [repeat, setRepeat] = useState<"off" | "track">("off");
    const [shuffle, setShuffle] = useState(false);
    const [sound, setSound] = useState<Audio.Sound | null>(null);
    const [playHistory, setPlayHistory] = useState<Track[]>([]);
    const [context, setContext] = useState<Track[]>([]);

    const queueRef = useRef<Track[]>([]);
    const repeatRef = useRef<"off" | "track">("off");
    const playTrackRef = useRef<any>(null);
    const currentTrackRef = useRef<Track | null>(null);
    const playHistoryRef = useRef<Track[]>([]);
    const contextRef = useRef<Track[]>([]);

    useEffect(() => {
        queueRef.current = queue;
    }, [queue]);

    useEffect(() => {
        repeatRef.current = repeat;
    }, [repeat]);

    useEffect(() => {
        currentTrackRef.current = currentTrack;
    }, [currentTrack]);

    useEffect(() => {
        playHistoryRef.current = playHistory;
    }, [playHistory]);

    useEffect(() => {
        contextRef.current = context;
    }, [context]);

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

                // Thêm vào play history
                setPlayHistory((prev) => {
                    const filtered = prev.filter((t) => t.id !== track.id);
                    return [...filtered, track];
                });

                // fetch lyrics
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
                            // repeat track
                            if (
                                repeatRef.current === "track" &&
                                currentTrackRef.current
                            ) {
                                playTrackRef.current?.(
                                    currentTrackRef.current,
                                    true,
                                );
                                return;
                            }
                            // next track
                            if (queueRef.current.length > 0) {
                                const next = queueRef.current[0];
                                setQueue((prev) => prev.slice(1));
                                playTrackRef.current?.(next, true);
                                return;
                            }
                            setIsPlaying(false);
                        }
                    },
                );

                if (autoPlay) {
                    await newSound.playAsync();
                    setIsPlaying(true);
                } else {
                    setIsPlaying(false);
                }

                await newSound.setIsLoopingAsync(repeat === "track");
                setSound(newSound);
            } catch (err) {
                console.error("Error in playTrack:", err);
            }
        },
        [sound, repeat],
    );

    useEffect(() => {
        playTrackRef.current = playTrack;
    }, [playTrack]);

    const playTrackWithContext = useCallback(
        async (
            track: Track,
            contextTracks: Track[],
            autoPlay: boolean = true,
        ) => {
            setContext(contextTracks);
            await playTrack(track, autoPlay);
        },
        [playTrack],
    );

    useEffect(() => {
        if (sound) {
            sound.setIsLoopingAsync(repeat === "track");
        }
    }, [repeat, sound]);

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
                } catch (err) {
                    console.error("Error getting sound status:", err);
                }
            }, 500);
        }

        return () => interval && clearInterval(interval);
    }, [sound, isPlaying]);

    const clearPlayer = useCallback(async () => {
        if (sound) {
            try {
                await sound.unloadAsync();
            } catch {}
        }
        setSound(null);
        setCurrentTrack(null);
        setIsPlaying(false);
        setPosition(0);
        setDuration(0);
        setQueue([]);
        setPlayHistory([]);
        setContext([]);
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
        } catch (err) {
            console.error("Error togglePlayPause:", err);
        }
    }, [sound, isPlaying]);

    const playNext = useCallback(() => {
        // Ưu tiên queue
        if (queue.length > 0) {
            const next = queue[0];
            setQueue((prev) => prev.slice(1));
            playTrack(next);
            return;
        }

        // Nếu không có queue, phát từ context
        if (context.length > 0 && currentTrack) {
            const currentIndex = context.findIndex(
                (t) => t.id === currentTrack.id,
            );
            if (currentIndex !== -1 && currentIndex < context.length - 1) {
                const next = context[currentIndex + 1];
                playTrack(next);
                return;
            }
        }

        // Không còn bài nào để phát
        Alert.alert(
            "Hàng đợi trống",
            "Vui lòng thêm bài hát vào hàng đợi để tiếp tục nghe.",
        );
    }, [queue, context, currentTrack, playTrack]);

    const playPrevious = useCallback(async () => {
        // Nếu đã nghe > 3s, restart bài hiện tại
        if (position > 3000) {
            await sound?.setPositionAsync(0);
            setPosition(0);
            return;
        }

        // Nếu < 3s, quay lại bài trước
        if (playHistory.length >= 2) {
            // Lấy bài trước bài hiện tại trong history
            const prevTrack = playHistory[playHistory.length - 2];
            // Xóa bài hiện tại khỏi history
            setPlayHistory((prev) => prev.slice(0, -1));
            // Phát bài trước (không thêm vào history lần nữa trong lần gọi này)
            const currentHistoryLength = playHistoryRef.current.length;
            await playTrack(prevTrack);
            // Khôi phục history về đúng độ dài
            setTimeout(() => {
                setPlayHistory((prev) => {
                    if (prev.length > currentHistoryLength) {
                        return prev.slice(0, currentHistoryLength);
                    }
                    return prev;
                });
            }, 100);
        } else if (context.length > 0 && currentTrack) {
            // Nếu không có history, thử tìm trong context
            const currentIndex = context.findIndex(
                (t) => t.id === currentTrack.id,
            );
            if (currentIndex > 0) {
                const prevTrack = context[currentIndex - 1];
                await playTrack(prevTrack);
            }
        }
    }, [position, playHistory, context, currentTrack, playTrack, sound]);

    const seekTo = useCallback(
        async (pos: number) => {
            try {
                await sound?.setPositionAsync(pos);
                setPosition(pos);
            } catch (err) {
                console.error("Error seeking:", err);
            }
        },
        [sound],
    );

    const addToQueue = useCallback((track: Track) => {
        setQueue((prev) => {
            if (prev.some((t) => t.id === track.id)) {
                setTimeout(() => {
                    Alert.alert(
                        "Đã có trong hàng đợi",
                        `"${track.name}" đã tồn tại`,
                    );
                }, 80);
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
            const duplicate = tracks.length - newTracks.length;

            if (duplicate > 0) {
                setTimeout(() => {
                    Alert.alert(
                        "Thông báo",
                        `${newTracks.length} bài được thêm. ${duplicate} bài đã tồn tại.`,
                    );
                }, 80);
            }

            return [...prev, ...newTracks];
        });
    }, []);

    const removeFromQueue = useCallback((trackId: string) => {
        setQueue((prev) => prev.filter((t) => t.id !== trackId));
    }, []);

    const toggleShuffle = useCallback(() => {
        setShuffle((prev) => !prev);
    }, []);

    const toggleRepeat = useCallback(() => {
        setRepeat((prev) => (prev === "track" ? "off" : "track"));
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
                playHistory,
                context,
                playTrack,
                playTrackWithContext,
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
    if (!context) throw new Error("usePlayer phải dùng trong PlayerProvider");
    return context;
}
