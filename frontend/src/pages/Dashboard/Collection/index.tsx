import { useState } from 'react'
import { Box, Pencil, Plus, Trash } from 'lucide-react'
import ProductFormModal from '../../../components/DashboardComponents/CollectionComponents/ProductFormModal'
import PageHeader from '../../../components/DashboardComponents/Shared/PageHeader'
import ReorderButtons from '../../../components/DashboardComponents/Shared/ReorderButtons'
import { confirmDelete, showError, showSuccess } from '../../../components/Shared/AlertDialog'
import { useDeleteProductMutation, useGetProductsQuery, useReorderProductsMutation } from '../../../clients/productApi'
import { getErrorMessage } from '../../../store'
import type { Product } from '../../../types/productTypes'

/** "Lumora Collection": the products, in the order the public page shows them. */
export default function Collection() {
  const { data: products, isLoading } = useGetProductsQuery()
  const [deleteProduct] = useDeleteProductMutation()
  const [reorderProducts, { isLoading: isReordering }] = useReorderProductsMutation()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)

  const ids = products?.map((product) => product.product_id) ?? []

  const openModal = (product: Product | null) => {
    setEditing(product)
    setModalOpen(true)
  }

  const handleReorder = async (newIds: number[]) => {
    try {
      await reorderProducts({ ids: newIds }).unwrap()
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const handleDelete = async (product: Product) => {
    if (!(await confirmDelete('This product will be permanently deleted.'))) {
      return
    }

    try {
      await deleteProduct(product.product_id).unwrap()
      showSuccess('Product deleted')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  return (
    <div>
      <PageHeader
        title="Lumora Collection"
        icon={Box}
        actions={
          <button type="button" className="btn btn-danger" onClick={() => openModal(null)}>
            <Plus size={16} /> Add Product
          </button>
        }
      />

      <div className="dashboard-card hover:transform-none!">
        <div className="dashboard-card-header pt-4">Products List</div>
        <div className="dashboard-card-body">
          <div className="table-responsive">
            <table className="data-table striped hover">
              <thead>
                <tr>
                  <th className="w-15">Order</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Price</th>
                  <th>Image</th>
                  <th className="w-27.5">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr>
                    <td colSpan={6} className="text-center! text-[#888]">
                      Loading...
                    </td>
                  </tr>
                )}
                {products?.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center! text-[#888]">
                      No products yet.
                    </td>
                  </tr>
                )}
                {products?.map((product, index) => (
                  <tr key={product.product_id}>
                    <td className="text-center!">
                      <ReorderButtons ids={ids} index={index} onReorder={handleReorder} disabled={isReordering} />
                    </td>
                    <td className="font-semibold">{product.name}</td>
                    <td className="wrap">{product.description}</td>
                    <td className="whitespace-nowrap">
                      {product.price !== null ? `$${product.price}` : <span className="text-[#999]">Price on Request</span>}
                    </td>
                    <td>
                      <img loading="lazy" src={product.image_url} alt={product.name} className="size-15 rounded-lg object-cover" />
                    </td>
                    <td>
                      <div className="flex gap-3">
                        <button
                          type="button"
                          className="cursor-pointer text-[#dc3545] transition hover:scale-110"
                          onClick={() => handleDelete(product)}
                          aria-label="Delete"
                        >
                          <Trash size={18} />
                        </button>
                        <button
                          type="button"
                          className="cursor-pointer text-[#198754] transition hover:scale-110"
                          onClick={() => openModal(product)}
                          aria-label="Edit"
                        >
                          <Pencil size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ProductFormModal open={modalOpen} product={editing} onClose={() => setModalOpen(false)} />
    </div>
  )
}
