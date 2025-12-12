import SongItem from "@/components/song/songItem";
import type { Song } from "@/types/library";
import { SimplifiedTrack } from "@/types/playlist";
import { memo, useMemo } from "react";

interface RecentlyPlayedItemProps {
    song: Song;
    onPress?: () => void;
    onMorePress?: () => void;
}

export const RecentlyPlayedItem = memo(function RecentlyPlayedItem({
    song,
    onPress,
    onMorePress,
}: RecentlyPlayedItemProps) {
    const simplifiedTrack: SimplifiedTrack = useMemo(
        () => ({
            id: song.id || "",
            title: song.title,
            artistName: song.artist,
            imageUrl: song.coverUrl,
            duration: 0,
        }),
        [song],
    );

    return (
        <SongItem
            item={simplifiedTrack}
            onPress={onPress}
            onMenuPress={onMorePress}
        />
    );
});
