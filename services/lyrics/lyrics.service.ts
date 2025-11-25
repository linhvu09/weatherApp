import { LyricLine } from "@/types/player";
import axios from "axios";

// Sử dụng LRCLIB API (miễn phí, không cần API key)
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
    /**
     * Lấy lời bài hát từ LRCLIB
     * @param trackName - Tên bài hát
     * @param artistName - Tên ca sĩ
     * @param albumName - Tên album (optional)
     * @param duration - Thời lượng bài hát (giây) (optional)
     */
    async getLyrics(
        trackName: string,
        artistName: string,
        albumName?: string,
        duration?: number,
    ): Promise<LyricLine[] | null> {
        try {
            console.log(`🎵 Fetching lyrics for: ${trackName} - ${artistName}`);

            // Try with full artist name first
            let result = await this.fetchFromAPI(
                trackName,
                artistName,
                albumName,
                duration,
            );

            // If not found and artist has comma (multiple artists), try with first artist only
            if (!result && artistName.includes(",")) {
                const firstArtist = artistName.split(",")[0].trim();
                console.log(
                    `🔄 Retrying with first artist only: ${firstArtist}`,
                );
                result = await this.fetchFromAPI(
                    trackName,
                    firstArtist,
                    albumName,
                    duration,
                );
            }

            return result;
        } catch (error: any) {
            console.log("⚠️ Could not fetch lyrics:", error.message);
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

            console.log(`🔍 API Request:`, params);

            const response = await axios.get<LRCLIBResponse>(
                `${LRCLIB_API}/get`,
                {
                    params,
                    timeout: 10000,
                },
            );

            if (response.data.syncedLyrics) {
                console.log("✅ Synced lyrics found");
                return this.parseLRC(response.data.syncedLyrics);
            } else if (response.data.plainLyrics) {
                console.log("✅ Plain lyrics found");
                return this.parsePlainLyrics(response.data.plainLyrics);
            }

            return null;
        } catch (error: any) {
            if (error.response?.status === 404) {
                console.log("⚠️ Lyrics not found for this search");
            } else if (
                error.code === "ECONNABORTED" ||
                error.message?.includes("timeout")
            ) {
                console.log("⚠️ Lyrics request timeout");
            } else {
                throw error;
            }
            return null;
        }
    }

    /**
     * Parse LRC format lyrics
     * Format: [mm:ss.xx]lyric text
     */
    private parseLRC(lrcText: string): LyricLine[] {
        const lines: LyricLine[] = [];
        const lrcLines = lrcText.split("\n");

        for (const line of lrcLines) {
            const match = line.match(/\[(\d{2}):(\d{2})\.(\d{2})\](.*)/);
            if (match) {
                const minutes = parseInt(match[1], 10);
                const seconds = parseInt(match[2], 10);
                const centiseconds = parseInt(match[3], 10);
                const text = match[4].trim();

                const timeMs =
                    minutes * 60 * 1000 + seconds * 1000 + centiseconds * 10;

                lines.push({ time: timeMs, text });
            }
        }

        return lines;
    }

    /**
     * Parse plain lyrics (không có timestamp)
     */
    private parsePlainLyrics(plainText: string): LyricLine[] {
        const lines = plainText.split("\n");
        return lines.map((text, index) => ({
            time: index * 3000, // Mỗi dòng cách nhau 3 giây
            text: text.trim(),
        }));
    }

    /**
     * Search lyrics by track ID (Spotify)
     * Cần thông tin track để tìm
     */
    async getLyricsByTrackId(
        trackId: string,
        trackName: string,
        artistName: string,
        albumName?: string,
        durationMs?: number,
    ): Promise<LyricLine[] | null> {
        const durationSec = durationMs
            ? Math.floor(durationMs / 1000)
            : undefined;
        return this.getLyrics(trackName, artistName, albumName, durationSec);
    }
}

export const lyricsService = new LyricsService();
