import { renderCard, CARD_SIZES, FALLBACK_CARD } from "@/features/share/card";

export const alt = "Wanana: The Intelligence Layer for African Music";
export const size = CARD_SIZES.wide;
export const contentType = "image/png";

export default async function Image() {
  return renderCard(FALLBACK_CARD);
}
