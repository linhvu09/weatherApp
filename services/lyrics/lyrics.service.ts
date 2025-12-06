import { LyricLine } from "@/types/player";
import axios from "axios";

const LRCLIB_API = "https://lrclib.net/api";

interface LRCLIBResponse {
    id: number;
    trackName: string;
    artistName: string;
    albumName: string;
    duration: number;
    plainLyrics: string;
    syncedLyrics: string | null;
}

export class LyricsService {
    async getLyrics(
        trackName: string,
        artistName: string,
        albumName?: string,
        duration?: number,
    ): Promise<LyricLine[] | null> {
        try {
            let res = await this.fetchFromAPI(
                trackName,
                artistName,
                albumName,
                duration,
            );

            // nếu meta nhiều nghệ sĩ → thử lấy nghệ sĩ đầu
            if (!res && artistName.includes(",")) {
                const firstArtist = artistName.split(",")[0].trim();
                res = await this.fetchFromAPI(
                    trackName,
                    firstArtist,
                    albumName,
                    duration,
                );
            }

            return res;
        } catch {
            return null;
        }
    }

    private async fetchFromAPI(
        trackName: string,
        artistName: string,
        albumName?: string,
        duration?: number,
    ): Promise<LyricLine[] | null> {
        try {
            const params: any = {
                track_name: trackName,
                artist_name: artistName,
            };

            if (albumName) params.album_name = albumName;
            if (duration) params.duration = Math.floor(duration);

            const res = await axios.get<LRCLIBResponse>(`${LRCLIB_API}/get`, {
                params,
                timeout: 10000,
            });

            const data = res.data;

            if (data.syncedLyrics) {
                return this.parseLRC(data.syncedLyrics);
            }

            if (data.plainLyrics) {
                return this.parsePlainLyrics(data.plainLyrics);
            }

            return null;
        } catch (err: any) {
            if (err?.response?.status === 404) return null;
            if (err?.code === "ECONNABORTED") return null;
            if (err?.message?.includes("timeout")) return null;
            throw err;
        }
    }

    private parseLRC(text: string): LyricLine[] {
        return text
            .split("\n")
            .map((line) => {
                const match = line.match(/\[(\d{2}):(\d{2})\.(\d{2})\](.*)/);
                if (!match) return null;

                const mins = Number(match[1]);
                const secs = Number(match[2]);
                const cs = Number(match[3]); // centiseconds
                const lyric = match[4].trim();

                return {
                    time: mins * 60000 + secs * 1000 + cs * 10,
                    text: lyric,
                };
            })
            .filter(Boolean) as LyricLine[];
    }

    private parsePlainLyrics(text: string): LyricLine[] {
        return text.split("\n").map((line, index) => ({
            time: index * 3000,
            text: line.trim(),
        }));
    }

    async getLyricsByTrackId(
        trackId: string,
        trackName: string,
        artistName: string,
        albumName?: string,
        durationMs?: number,
    ): Promise<LyricLine[] | null> {
        const duration = durationMs ? Math.floor(durationMs / 1000) : undefined;
        return this.getLyrics(trackName, artistName, albumName, duration);
    }
}

export const lyricsService = new LyricsService();
