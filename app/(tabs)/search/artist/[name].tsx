import ArtistDetailView from "@/components/artist/ArtistDetailView";
import { useLocalSearchParams } from "expo-router";

export default function ArtistDetail() {
    const { name, img, id } = useLocalSearchParams<{
        name: string;
        img: string;
        id: string;
    }>();

    return (
        <ArtistDetailView artistId={id} artistName={name} artistImage={img} />
    );
}
