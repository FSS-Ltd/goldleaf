import { WaitlistForm } from "@/components/WaitlistForm";
import type { ProductId } from "@/content/products";

/** The #waiting-list target that every "coming soon" button links to. */
export function WaitlistBlock({ product, title }: { product: ProductId; title: string }) {
  return (
    <div id="waiting-list" className="rounded-card border border-line bg-paper p-6 md:p-8">
      <h2 className="mb-5 !text-[1.75rem]">{title}</h2>
      <WaitlistForm product={product} />
    </div>
  );
}
