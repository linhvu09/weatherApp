/**
 * Map Spotify Track ID → Backend MongoDB Custom ID
 * Thêm các bài hát ở đây để backend tìm đúng
 */
export const TRACK_ID_MAP: Record<string, string> = {
    // Spotify ID → MongoDB custom ID
    "3lRmSlzmRt6bmRpMhT1vpc": "3b34161QoxLwsqhWSPy9i5", // Thanh Xuân - Da LAB
    "5emmSIiiQUFTvGnk85VUeX": "3EuOQ0v6LxsNFSf3BF5wrw", // Một Nhà - Beat
    "7lmeHLHBe4nmXzuXc0HDjk": "7lmeHLHBe4nmXzuXc0HDjk", // Testify
    "5rSAUmbOg4giDrM29vUyHe": "5rSAUmbOg4giDrM29vUyHe", // Nơi Này Có Anh

    // Thêm mapping mới ở đây...
};

/**
 * Convert Spotify ID sang MongoDB ID để gọi backend
 */
export function getBackendTrackId(spotifyId: string): string {
    return TRACK_ID_MAP[spotifyId] || spotifyId;
}
