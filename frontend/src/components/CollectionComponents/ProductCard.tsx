import type { Product } from '../../types/productTypes'

/** "25.00" → "$25.00"; null → "Price on Request" (the admin left the price empty). */
function formatPrice(price: string | null) {
  return price === null ? null : `$${Number(price).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
}

/**
 * One product of the Lumora Collection: photo on top (zooms in a little on hover while the card lifts),
 * then the name, the description and the price.
 */
export default function ProductCard({ product }: { product: Product }) {
  const price = formatPrice(product.price)

  return (
    <div className="group h-full overflow-hidden rounded-xl border border-[#f0ebe7] bg-white shadow-[0_4px_20px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_12px_40px_rgba(0,0,0,0.15)]">
      <div className="relative h-55 overflow-hidden bg-[#f8f5f2] after:pointer-events-none after:absolute after:inset-0 after:bg-linear-to-b after:from-transparent after:from-70% after:to-[rgba(44,24,16,0.05)] md:h-80">
        <img
          loading="lazy"
          src={product.image_url}
          alt={product.name}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="bg-white px-3.75 pt-5 pb-5.5 text-center md:px-5.5 md:pt-6.25 md:pb-7">
        <h4 className="mb-3 font-playfair text-[1.35rem] font-semibold tracking-[0.5px] text-[#2C1810]!">{product.name}</h4>
        <p className="mb-0 text-[0.95rem] leading-[1.7] whitespace-pre-line text-[#777]">{product.description}</p>
        <div className="mt-3.75 border-t border-[#f0ebe7] pt-3.75 text-2xl font-bold text-[#D4A574]">
          {price ?? <span className="text-base font-normal text-[#999]">Price on Request</span>}
        </div>
      </div>
    </div>
  )
}
