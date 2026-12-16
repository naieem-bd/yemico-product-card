"use client";

import { IconButton } from "@/components/ui/IconButton";
import { HeartIcon } from "@/components/ui/icons";
import { useFavoritesStore } from "@/features/favorites/store";

type FavoriteButtonProps = {
  productId: string;
  productName: string;
};

export function FavoriteButton({ productId, productName }: FavoriteButtonProps) {
  const favorite = useFavoritesStore((state) => state.ids.includes(productId));
  const toggle = useFavoritesStore((state) => state.toggle);

  return (
    <IconButton
      size="md"
      label={favorite ? `Remove ${productName} from favorites` : `Add ${productName} to favorites`}
      aria-pressed={favorite}
      onClick={() => toggle(productId)}
      className="bg-surface hover:bg-soft active:bg-soft-active aria-pressed:text-heart"
    >
      <HeartIcon filled={favorite} />
    </IconButton>
  );
}
