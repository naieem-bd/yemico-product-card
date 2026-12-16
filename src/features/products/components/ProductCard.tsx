import { IconButton } from "@/components/ui/IconButton";
import {
  BowlIcon,
  FarmerIcon,
  HeartIcon,
  MedalIcon,
  PinIcon,
  StarIcon,
} from "@/components/ui/icons";
import {
  InfoPanelButton,
  InfoPanelIconButton,
  InfoPanelProvider,
  InfoPanelStage,
} from "@/features/products/components/InfoPanel";
import { PurchaseBox } from "@/features/products/components/PurchaseBox";
import { ShareButton } from "@/features/products/components/ShareButton";
import { Viewer360 } from "@/features/products/components/Viewer360";
import { getFruitStyle } from "@/features/products/fruitStyles";
import type { Product } from "@/features/products/schema";
import { MIN_QUANTITY } from "@/lib/constants";
import { formatDhakaDateTime } from "@/lib/date";

export function ProductCard({ product }: { product: Product }) {
  const { id, name } = product;
  const rating = product.rating.toFixed(1);

  return (
    <article
      id={id}
      aria-label={name}
      className="min-w-0 scroll-mt-4 rounded-card border-2 border-leaf bg-frame p-2"
    >
      <InfoPanelProvider>
        <div className="flex items-center gap-2">
          <InfoPanelIconButton panel="producer" label={`${name} producer's profile`}>
            <FarmerIcon />
          </InfoPanelIconButton>
          <div className="min-w-0 flex-1 text-center">
            <h2 className="text-[21px] leading-[1.15] font-bold tracking-[-0.01em]">{name}</h2>
            <span className="block text-sm leading-tight">{`Min order ${MIN_QUANTITY} KG`}</span>
          </div>
          {/* Favorites give this button its behavior. */}
          <IconButton
            size="md"
            label={`Add ${name} to favorites`}
            aria-pressed={false}
            className="bg-surface"
          >
            <HeartIcon />
          </IconButton>
        </div>

        <InfoPanelStage
          viewer={
            <>
              <Viewer360 productName={name} fruit={getFruitStyle(id)} />
              <ShareButton productId={id} productName={name} />
            </>
          }
          panels={{
            producer: { title: "Producer's profile", text: product.producer },
            quality: { title: "Quality", text: product.quality },
            origin: {
              title: "Origin",
              text: product.origin,
              details: [
                { label: "Serial no.", value: product.serialNumber },
                { label: "Listed", value: formatDhakaDateTime(product.listedAt) },
              ],
            },
            prepare: { title: "Prepare", text: product.prepare },
          }}
        >
          {/* The labels let pointers through, so a drag can start on them. */}
          <p className="pointer-events-none absolute top-2.5 left-3 flex items-center gap-1 text-[15px] leading-[1.45] font-semibold">
            <StarIcon />
            <span aria-hidden="true">{rating}</span>
            <span className="sr-only">{`Rated ${rating} out of 5`}</span>
          </p>
          {product.organic && (
            <p className="pointer-events-none absolute top-9 left-3 text-sm leading-[1.45] font-semibold text-leaf">
              Organic
            </p>
          )}
        </InfoPanelStage>

        <div className="grid grid-cols-3 gap-1.5">
          <InfoPanelButton panel="quality">
            <MedalIcon />
            Quality
          </InfoPanelButton>
          <InfoPanelButton panel="origin">
            <PinIcon />
            Origin
          </InfoPanelButton>
          <InfoPanelButton panel="prepare">
            <BowlIcon />
            Prepare
          </InfoPanelButton>
        </div>

        <PurchaseBox productName={name} pricePerKg={product.pricePerKg} />
      </InfoPanelProvider>
    </article>
  );
}
