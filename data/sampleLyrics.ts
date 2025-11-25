import { LyricLine } from "@/types/player";

// Sample lyrics data - thay đổi theo bài hát thật của bạn
export const sampleLyrics: LyricLine[] = [
    { time: 0, text: "Intro..." },
    { time: 5000, text: "Verse 1" },
    { time: 8000, text: "Em à em ơi nghe anh nói đây" },
    { time: 12000, text: "Trước khi em đi xa phai" },
    { time: 16000, text: "Anh muốn nói với em điều này" },
    { time: 20000, text: "Rằng anh yêu em nhiều lắm" },
    { time: 24000, text: "" },
    { time: 26000, text: "Chorus" },
    { time: 28000, text: "Anh sẽ luôn bên em mãi mãi" },
    { time: 32000, text: "Dù cho đời có thế nào đi nữa" },
    { time: 36000, text: "Em là ánh sáng của anh" },
    { time: 40000, text: "Là tất cả trong cuộc đời này" },
    { time: 44000, text: "" },
    { time: 46000, text: "Verse 2" },
    { time: 48000, text: "Những ngày tháng bên nhau" },
    { time: 52000, text: "Là khoảng thời gian đẹp nhất" },
    { time: 56000, text: "Anh sẽ không bao giờ quên" },
    { time: 60000, text: "Những kỷ niệm mà em đã cho anh" },
    { time: 64000, text: "" },
    { time: 66000, text: "Bridge" },
    { time: 68000, text: "Và dù cho ngày mai xa cách" },
    { time: 72000, text: "Tim anh vẫn luôn hướng về em" },
    { time: 76000, text: "Em ơi đừng quên anh nhé" },
    { time: 80000, text: "Vì anh sẽ luôn nhớ về em" },
    { time: 84000, text: "" },
    { time: 86000, text: "Chorus (Repeat)" },
    { time: 88000, text: "Anh sẽ luôn bên em mãi mãi" },
    { time: 92000, text: "Dù cho đời có thế nào đi nữa" },
    { time: 96000, text: "Em là ánh sáng của anh" },
    { time: 100000, text: "Là tất cả trong cuộc đời này" },
    { time: 104000, text: "" },
    { time: 108000, text: "Outro" },
    { time: 110000, text: "Em à... anh yêu em" },
    { time: 114000, text: "..." },
];

// Helper function để lấy lyrics theo track ID (tương lai có thể fetch từ API)
export const getLyricsForTrack = (trackId: string): LyricLine[] | undefined => {
    // Hiện tại trả về sample lyrics cho tất cả các bài
    // Sau này có thể map theo trackId hoặc fetch từ API
    return sampleLyrics;
};
