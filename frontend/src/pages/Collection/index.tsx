import { useGetProductsQuery } from '../../clients/productApi'
import ProductCard from '../../components/CollectionComponents/ProductCard'
import GradientTitle from '../../components/Shared/GradientTitle'
import PageBanner from '../../components/Shared/PageBanner'
import Reveal from '../../components/Shared/Reveal'

/** The Lumora Collection: the collection banner, the gold title and every product in the admin's order. */
export default function Collection() {
  const { data: products = [], isLoading } = useGetProductsQuery()

  return (
    <>
      <PageBanner bannerKey="collection" className="mb-0" />

      <div className="px-6 py-6">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <GradientTitle>Discover our curated selection of premium products</GradientTitle>
        </div>

        {!isLoading && products.length === 0 && <p className="text-center">Our products will be shown here soon.</p>}

        <div className="mx-auto grid max-w-350 grid-cols-1 gap-5 px-3.75 pb-12 min-[577px]:grid-cols-2 min-[577px]:gap-6.25 min-[993px]:grid-cols-3 min-[993px]:gap-7.5">
          {products.map((product, index) => (
            <Reveal key={product.product_id} delay={(index % 3) * 0.1} className="h-full">
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </div>
    </>
  )
}
