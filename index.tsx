import { useState } from "react";
import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import {
  Check,
  Droplets,
  Loader2,
  Minus,
  PawPrint,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CartDrawer } from "@/components/store/CartDrawer";
import {
  AnnouncementBar,
  BRAND_NAME,
  ComparisonSection,
  FaqSection,
  HowItWorksSection,
  SiteFooter,
  WhySection,
} from "@/components/store/Sections";
import { formatMoney, sizedImage, storeQueryOptions } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { cn } from "@/lib/utils";

const TITLE = `${BRAND_NAME} — Slow-Feeder Dog Toy Tumbler`;
const DESCRIPTION =
  "The food dispensing dog toy tumbler that keeps your dog calm, busy and eating slower. Free tracked shipping over $25 and a 30-day happiness guarantee.";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQueryOptions),
  head: ({ loaderData }) => {
    const image = loaderData?.product?.node.images.edges[0]?.node.url;
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESCRIPTION },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESCRIPTION },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(image
          ? [
              { property: "og:image", content: image },
              { name: "twitter:image", content: image },
            ]
          : []),
      ],
    };
  },
  component: Index,
  errorComponent: StoreError,
  notFoundComponent: () => <p className="p-10 text-center">Page not found.</p>,
});

function StoreError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  console.error(error);
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-bold">We couldn't load the store</h1>
      <p>Please try again in a moment.</p>
      <Button
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </Button>
    </div>
  );
}

const heroBullets = [
  "Turns gulped-down meals into slow, healthy play",
  "Keeps busy minds occupied when you're away",
  "Adjustable opening fits your dog's kibble",
];

const trustIcons = [
  { icon: ShieldCheck, label: "BPA-Free Food-Grade ABS" },
  { icon: Droplets, label: "Easy Twist-Open Wash" },
  { icon: Sparkles, label: "Dishwasher Safe" },
];

function Index() {
  // Loader data travels with the server-rendered page, so the first client render matches it.
  const data = Route.useLoaderData();
  const product = data.product;
  const variants = product?.node.variants.edges.map((e) => e.node) ?? [];
  const images = product?.node.images.edges.map((e) => e.node) ?? [];

  const [variantId, setVariantId] = useState(
    () => (variants.find((v) => v.availableForSale) ?? variants[0])?.id,
  );
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(images[0]?.url);

  const addItem = useCartStore((s) => s.addItem);
  const setCartOpen = useCartStore((s) => s.setOpen);
  const isLoading = useCartStore((s) => s.isLoading);

  const selected = variants.find((v) => v.id === variantId);
  const optionName = product?.node.options[0]?.name ?? "Option";

  const selectVariant = (id: string) => {
    setVariantId(id);
    const image = variants.find((v) => v.id === id)?.image;
    if (image) setActiveImage(image.url);
  };

  const handleAddToCart = async () => {
    if (!product || !selected) return;
    const added = await addItem({
      product,
      variantId: selected.id,
      variantTitle: selected.title,
      price: selected.price,
      quantity,
      selectedOptions: selected.selectedOptions,
    });
    if (added) setCartOpen(true);
    else toast.error("We couldn't add that to your cart. Please try again.");
  };

  const canBuy = Boolean(selected?.availableForSale) && !isLoading;

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-2 text-lg font-bold text-foreground">
          <PawPrint className="h-6 w-6" aria-hidden />
          {BRAND_NAME}
        </div>
        <CartDrawer />
      </header>

      <main>
        {!product || !selected ? (
          <p className="px-4 py-32 text-center text-lg">No products found</p>
        ) : (
          <>
            <section className="mx-auto grid max-w-6xl gap-8 px-4 pb-16 pt-4 sm:px-6 md:grid-cols-2 md:gap-12 md:pb-24 md:pt-8">
              {/* Gallery */}
              <div className="min-w-0">
                <div className="aspect-square overflow-hidden rounded-lg border bg-card">
                  {activeImage && (
                    <img
                      src={sizedImage(activeImage, 1000)}
                      alt="Food Dispensing Dog Toy Tumbler"
                      width={1000}
                      height={1000}
                      fetchPriority="high"
                      className="h-full w-full object-contain"
                    />
                  )}
                </div>
                <ul className="mt-3 flex gap-2 overflow-x-auto pb-2" aria-label="Product photos">
                  {images.map((image, index) => (
                    <li key={image.url} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => setActiveImage(image.url)}
                        aria-label={`Show photo ${index + 1}`}
                        aria-pressed={activeImage === image.url}
                        className={cn(
                          "block h-16 w-16 overflow-hidden rounded-lg border-2 bg-card transition-colors sm:h-20 sm:w-20",
                          activeImage === image.url
                            ? "border-primary"
                            : "border-transparent hover:border-border",
                        )}
                      >
                        <img
                          src={sizedImage(image.url, 160)}
                          alt=""
                          loading="lazy"
                          width={80}
                          height={80}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Buying controls */}
              <div className="min-w-0">
                <span className="inline-flex rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wider text-foreground">
                  Interactive Slow-Feeder Tumbler
                </span>
                <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight md:text-5xl">
                  Keep Your Dog Calm, Busy & Eating Slower
                </h1>
                <p className="mt-4 text-3xl font-bold text-foreground" data-testid="selected-price">
                  {formatMoney(selected.price)}
                </p>
                <ul className="mt-5 space-y-2.5">
                  {heroBullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-3">
                      <Check className="mt-0.5 h-5 w-5 shrink-0 text-foreground" aria-hidden />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <fieldset className="mt-8">
                  <legend className="text-sm font-semibold text-foreground">
                    {optionName}: <span className="font-normal text-body">{selected.title}</span>
                  </legend>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {variants.map((variant) => (
                      <button
                        key={variant.id}
                        type="button"
                        disabled={!variant.availableForSale}
                        aria-pressed={variant.id === selected.id}
                        onClick={() => selectVariant(variant.id)}
                        className={cn(
                          "flex items-center gap-3 rounded-lg border-2 bg-card p-2.5 text-left transition-colors disabled:opacity-50",
                          variant.id === selected.id
                            ? "border-primary"
                            : "border-border hover:border-primary/40",
                        )}
                      >
                        {variant.image && (
                          <img
                            src={sizedImage(variant.image.url, 120)}
                            alt=""
                            loading="lazy"
                            width={48}
                            height={48}
                            className="h-12 w-12 shrink-0 rounded-md object-cover"
                          />
                        )}
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-foreground">
                            {variant.title}
                          </span>
                          <span className="block text-sm">
                            {variant.availableForSale ? formatMoney(variant.price) : "Sold out"}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="mt-6 flex items-center gap-4">
                  <span className="text-sm font-semibold text-foreground">Quantity</span>
                  <div className="flex items-center rounded-lg border bg-card">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      disabled={quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="flex h-11 w-11 items-center justify-center text-foreground disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span
                      className="w-10 text-center font-semibold text-foreground"
                      aria-live="polite"
                      data-testid="quantity"
                    >
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setQuantity((q) => q + 1)}
                      className="flex h-11 w-11 items-center justify-center text-foreground"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <Button
                  onClick={() => void handleAddToCart()}
                  disabled={!canBuy}
                  className="mt-6 h-14 w-full rounded-lg text-lg font-semibold"
                >
                  {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Add to Cart"}
                </Button>

                <ul className="mt-6 grid grid-cols-3 gap-3">
                  {trustIcons.map(({ icon: Icon, label }) => (
                    <li
                      key={label}
                      className="flex flex-col items-center gap-2 rounded-lg bg-accent px-2 py-4 text-center text-xs font-medium text-foreground sm:text-sm"
                    >
                      <Icon className="h-5 w-5" aria-hidden />
                      {label}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <WhySection />
            <ComparisonSection />
            <HowItWorksSection />
            <FaqSection />

            {/* Sticky buy bar on phones */}
            <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-card px-4 py-3 md:hidden">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
                <div className="min-w-0">
                  <p className="truncate text-sm">{selected.title}</p>
                  <p className="text-lg font-bold text-foreground">{formatMoney(selected.price)}</p>
                </div>
                <Button
                  onClick={() => void handleAddToCart()}
                  disabled={!canBuy}
                  className="h-12 rounded-lg px-8 text-base font-semibold"
                >
                  {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Buy Now"}
                </Button>
              </div>
            </div>
          </>
        )}
      </main>

      <SiteFooter policies={data.policies} />
    </div>
  );
}
