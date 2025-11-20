import { TrackMockData } from "@/types/player";
import { userApiClient } from "../api-user-be";

export class TrackService {
    async getTrackById(trackId: string): Promise<TrackMockData> {
        try {
            console.log("🌐 Calling backend API: GET /api/tracks/" + trackId);
            const response = await userApiClient.get(`api/tracks/${trackId}`);
            console.log(
                "📦 Backend full response:",
                JSON.stringify(response.data, null, 2),
            );
            // API returns { success, message, data: TrackMockData }
            return response.data?.data || response.data;
        } catch (error: any) {
            console.error(
                "❌ Backend API Error:",
                error.response?.status,
                error.response?.data || error.message,
            );
            throw error;
        }
    }
}
export const trackService = new TrackService();
