import { getBackendTrackId } from "@/data/trackMapping";
import { lyricsService } from "@/services/lyrics";
import { trackService } from "@/services/track/track.service";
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
    setPlayerContext: (context: Track[]) => void;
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
                    console.log(
                        "playTrack - Không có preview_url, cần fetch từ backend",
                    );
                    setIsPlaying(false);
                    Alert.alert(
                        "Không có bản xem trước",
                        `Bài hát "${track.name}" không có sẵn bản xem trước để phát.`,
                    );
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
                    async (status) => {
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
                            // next track in queue
                            if (queueRef.current.length > 0) {
                                const next = queueRef.current[0];
                                setQueue((prev) => prev.slice(1));
                                playTrackRef.current?.(next, true);
                                return;
                            }
                            // next track in context (playlist/album)
                            if (
                                contextRef.current.length > 0 &&
                                currentTrackRef.current
                            ) {
                                console.log(
                                    "Song ended - Checking context for next track...",
                                );
                                console.log(
                                    "Context length:",
                                    contextRef.current.length,
                                );
                                const currentIndex =
                                    contextRef.current.findIndex(
                                        (t) =>
                                            t.id ===
                                            currentTrackRef.current?.id,
                                    );
                                console.log(
                                    "Current track index:",
                                    currentIndex,
                                );
                                console.log(
                                    "Current track:",
                                    currentTrackRef.current?.name,
                                );

                                if (
                                    currentIndex !== -1 &&
                                    currentIndex < contextRef.current.length - 1
                                ) {
                                    const next =
                                        contextRef.current[currentIndex + 1];
                                    console.log(
                                        "Playing next track:",
                                        next.name,
                                    );
                                    playTrackRef.current?.(next, true);
                                    return;
                                } else {
                                    console.log(
                                        "Reached end of context or track not found",
                                    );
                                }
                            }
                            // Bài từ Search (không có queue, không có context) → tự động load Radio
                            console.log("Checking if should load Radio...");
                            console.log(
                                "Current track sourceContext:",
                                currentTrackRef.current?.sourceContext,
                            );
                            console.log(
                                "Queue length:",
                                queueRef.current.length,
                            );
                            console.log(
                                "Context length:",
                                contextRef.current.length,
                            );

                            if (
                                currentTrackRef.current?.sourceContext ===
                                    "search" &&
                                queueRef.current.length === 0 &&
                                contextRef.current.length === 0
                            ) {
                                try {
                                    console.log(
                                        "Search song ended - Waiting 5s before loading Radio...",
                                    );

                                    // Đợi 5 giây trước khi load Radio
                                    await new Promise((resolve) =>
                                        setTimeout(resolve, 5000),
                                    );

                                    console.log("Loading Radio...");
                                    const recommendations =
                                        await trackService.getRecommendations(
                                            currentTrackRef.current.id,
                                            20,
                                        );

                                    if (recommendations.length > 0) {
                                        const radioTracks: Track[] =
                                            recommendations.map((rec: any) => ({
                                                id: rec.id,
                                                name: rec.name,
                                                artists: rec.artists.map(
                                                    (a: any) => ({
                                                        id: a.id,
                                                        name: a.name,
                                                    }),
                                                ),
                                                album: {
                                                    id: rec.album.id,
                                                    name: rec.album.name,
                                                    images: rec.album.images,
                                                },
                                                duration_ms: rec.duration_ms,
                                                preview_url: rec.preview_url,
                                                uri: rec.uri,
                                                sourceContext: "search",
                                            }));

                                        console.log(
                                            `Radio loaded: ${radioTracks.length} tracks`,
                                        );
                                        // Thêm bài hiện tại vào đầu để có thể Previous về
                                        setContext([
                                            currentTrackRef.current!,
                                            ...radioTracks,
                                        ]);
                                        playTrackRef.current?.(
                                            radioTracks[0],
                                            true,
                                        );
                                        return;
                                    }
                                } catch (error) {
                                    console.error(
                                        "Error loading Radio:",
                                        error,
                                    );
                                }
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
            console.log(
                "playTrackWithContext - contextTracks length:",
                contextTracks.length,
            );
            console.log("playTrackWithContext - track:", track.name);
            setContext(contextTracks);
            await playTrack(track, autoPlay);
        },
        [playTrack],
    );

    const setPlayerContext = useCallback((contextTracks: Track[]) => {
        console.log(
            "setPlayerContext - setting context with",
            contextTracks.length,
            "tracks",
        );
        setContext(contextTracks);
    }, []);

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

    const playNext = useCallback(async () => {
        console.log("playNext - queue length:", queue.length);
        console.log("playNext - context length:", context.length);
        console.log(
            "playNext - currentTrack:",
            currentTrack?.id,
            currentTrack?.name,
        );

        // Ưu tiên queue
        if (queue.length > 0) {
            const next = queue[0];
            setQueue((prev) => prev.slice(1));
            await playTrack(next);
            return;
        }

        // Nếu không có queue, phát từ context (album/playlist)
        if (context.length > 0 && currentTrack) {
            console.log("playNext - Có context, tìm current trong context...");
            const currentIndex = context.findIndex(
                (t) => t.id === currentTrack.id,
            );
            console.log("playNext - currentIndex:", currentIndex);

            if (currentIndex === -1) {
                console.log(
                    "playNext - Bài hiện tại không trong context, phát bài đầu",
                );
                await playTrack(context[0]);
                return;
            }

            if (currentIndex < context.length - 1) {
                let next = context[currentIndex + 1];
                console.log("playNext - Phát bài tiếp:", next.name);
                console.log("playNext - next.preview_url:", next.preview_url);
                console.log("playNext - next.id:", next.id);

                // Nếu không có preview_url, fetch từ backend
                if (!next.preview_url) {
                    try {
                        console.log(
                            "playNext - Fetching preview_url từ backend...",
                        );
                        const backendId = getBackendTrackId(next.id);
                        const trackData =
                            await trackService.getTrackById(backendId);

                        if (trackData.preview_url) {
                            // Cập nhật track với preview_url mới
                            next = {
                                ...next,
                                preview_url: trackData.preview_url,
                            };
                            // Cập nhật context để lần sau không cần fetch nữa
                            setContext((prev) => {
                                const updated = [...prev];
                                updated[currentIndex + 1] = next;
                                return updated;
                            });
                            console.log("playNext - Đã fetch được preview_url");
                        } else {
                            Alert.alert(
                                "Không có bản xem trước",
                                `Bài hát "${next.name}" không có sẵn bản xem trước để phát.`,
                            );
                            return;
                        }
                    } catch (error) {
                        console.error(
                            "playNext - Lỗi khi fetch preview_url:",
                            error,
                        );
                        Alert.alert(
                            "Không có bản xem trước",
                            `Bài hát "${next.name}" không có sẵn bản xem trước để phát.`,
                        );
                        return;
                    }
                }

                await playTrack(next);
                return;
            }
            // Đã hết bài trong album/playlist
            console.log("playNext - Đã hết bài trong context");
            Alert.alert(
                "Đã hết bài",
                "Bạn đã nghe hết các bài trong album/playlist này.",
            );
            return;
        }

        // Không có queue và không có context → Load Radio
        console.log("playNext - Không có queue và context, loading Radio...");

        if (currentTrack) {
            try {
                const recommendations = await trackService.getRecommendations(
                    currentTrack.id,
                    20,
                );

                console.log(
                    "playNext - Recommendations received:",
                    recommendations.length,
                );

                if (recommendations.length > 0) {
                    const radioTracks: Track[] = recommendations.map(
                        (rec: any) => ({
                            id: rec.id,
                            name: rec.name,
                            artists: rec.artists.map((a: any) => ({
                                id: a.id,
                                name: a.name,
                            })),
                            album: {
                                id: rec.album.id,
                                name: rec.album.name,
                                images: rec.album.images,
                            },
                            duration_ms: rec.duration_ms,
                            preview_url: rec.preview_url,
                            uri: rec.uri,
                            sourceContext: "search",
                        }),
                    );

                    console.log(
                        `playNext - Radio loaded: ${radioTracks.length} tracks`,
                    );
                    console.log(
                        `playNext - First track: ${radioTracks[0].name}`,
                    );
                    console.log(
                        `playNext - First track preview_url: ${radioTracks[0].preview_url}`,
                    );

                    // Thêm bài hiện tại vào đầu context để có thể Previous về
                    setContext([currentTrack, ...radioTracks]);
                    await playTrack(radioTracks[0]);
                    return;
                } else {
                    console.log("playNext - No recommendations found");
                }
            } catch (error) {
                console.error("playNext - Error loading Radio:", error);
            }
        }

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

        // Nếu < 3s, ưu tiên lùi bài trong context (album/playlist)
        if (context.length > 0 && currentTrack) {
            const currentIndex = context.findIndex(
                (t) => t.id === currentTrack.id,
            );
            if (currentIndex > 0) {
                let prevTrack = context[currentIndex - 1];

                // Nếu không có preview_url, fetch từ backend
                if (!prevTrack.preview_url) {
                    try {
                        console.log(
                            "playPrevious - Fetching preview_url từ backend...",
                        );
                        const backendId = getBackendTrackId(prevTrack.id);
                        const trackData =
                            await trackService.getTrackById(backendId);

                        if (trackData.preview_url) {
                            prevTrack = {
                                ...prevTrack,
                                preview_url: trackData.preview_url,
                            };
                            setContext((prev) => {
                                const updated = [...prev];
                                updated[currentIndex - 1] = prevTrack;
                                return updated;
                            });
                        } else {
                            Alert.alert(
                                "Không có bản xem trước",
                                `Bài hát "${prevTrack.name}" không có sẵn bản xem trước để phát.`,
                            );
                            return;
                        }
                    } catch (error) {
                        console.error(
                            "playPrevious - Lỗi khi fetch preview_url:",
                            error,
                        );
                        Alert.alert(
                            "Không có bản xem trước",
                            `Bài hát "${prevTrack.name}" không có sẵn bản xem trước để phát.`,
                        );
                        return;
                    }
                }

                await playTrack(prevTrack);
                return;
            } else {
                // Đã ở bài đầu tiên trong context
                Alert.alert(
                    "Đã ở đầu danh sách",
                    "Đây là bài đầu tiên trong album/playlist.",
                );
                return;
            }
        }

        // Nếu không có context, dùng history
        if (playHistory.length >= 2) {
            const prevTrack = playHistory[playHistory.length - 2];
            setPlayHistory((prev) => prev.slice(0, -1));
            const currentHistoryLength = playHistoryRef.current.length;
            await playTrack(prevTrack);
            setTimeout(() => {
                setPlayHistory((prev) => {
                    if (prev.length > currentHistoryLength) {
                        return prev.slice(0, currentHistoryLength);
                    }
                    return prev;
                });
            }, 100);
        } else {
            Alert.alert(
                "Không có bài trước",
                "Không có bài hát nào để quay lại.",
            );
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
                setPlayerContext,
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
