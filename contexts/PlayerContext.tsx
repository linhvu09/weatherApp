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
    const [repeat, setRepeat] = useState<"off" | "track">("off");
    const [shuffle, setShuffle] = useState(false);
    const [sound, setSound] = useState<Audio.Sound | null>(null);

    const queueRef = useRef<Track[]>([]);
    const repeatRef = useRef<"off" | "track">("off");
    const playTrackRef = useRef<any>(null);
    const currentTrackRef = useRef<Track | null>(null);

    useEffect(() => {
        queueRef.current = queue;
    }, [queue]);

    useEffect(() => {
        repeatRef.current = repeat;
    }, [repeat]);

    useEffect(() => {
        currentTrackRef.current = currentTrack;
    }, [currentTrack]);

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
        if (queue.length > 0) {
            const next = queue[0];
            setQueue((prev) => prev.slice(1));
            playTrack(next);
        }
    }, [queue, playTrack]);

    const playPrevious = useCallback(() => {
        if (position > 3000) setPosition(0);
    }, [position]);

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
    if (!context) throw new Error("usePlayer phải dùng trong PlayerProvider");
    return context;
}
