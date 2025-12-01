export function formatDurationToHMS(ms: number): string {
    if (!ms || ms < 0) {
        return "00:00";
    }

    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (num: number): string => String(num).padStart(2, "0");

    let result = `${pad(minutes)}:${pad(seconds)}`;

    if (hours > 0) {
        result = `${pad(hours)}:${result}`;
    }

    return result;
}
