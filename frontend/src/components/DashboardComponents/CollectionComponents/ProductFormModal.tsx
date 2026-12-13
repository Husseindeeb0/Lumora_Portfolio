import { useState, type FormEvent } from 'react'
import Modal from '../../Shared/Modal'
import { showError, showSuccess } from '../../Shared/AlertDialog'
import ImageFileInput from '../Shared/ImageFileInput'
import InputGroup from '../Shared/InputGroup'
import { useCreateProductMutation, useUpdateProductMutation } from '../../../clients/productApi'
import { getErrorMessage } from '../../../store'
import type { Product } from '../../../types/productTypes'
import { validateProduct, type ProductForm } from '../../../validators/productValidator'
import { hasErrors, type FormErrors } from '../../../validators/sharedValidator'

interface ProductFormModalProps {
  open: boolean
  /** null = "Add Product", a product = edit it (a page on the live site, a window here). */
  product: Product | null
  onClose: () => void
}

const EMPTY_FORM: ProductForm = { name: '', description: '', price: '', image: null }

export default function ProductFormModal({ open, product, onClose }: ProductFormModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={product ? 'Edit Product' : 'Add Product'} size={product ? 'lg' : 'sm'}>
      <ProductFormBody product={product} onClose={onClose} />
    </Modal>
  )
}

/** Mounted each time the window opens, so it starts from the product's current values. */
function ProductFormBody({ product, onClose }: Omit<ProductFormModalProps, 'open'>) {
  const [form, setForm] = useState<ProductForm>(
    product ? { name: product.name, description: product.description, price: product.price ?? '', image: null } : EMPTY_FORM,
  )
  const [errors, setErrors] = useState<FormErrors<ProductForm>>({})
  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation()
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation()

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const formErrors = validateProduct(form, product === null)
    setErrors(formErrors)
    if (hasErrors(formErrors)) {
      return
    }

    // An empty price means "Price on Request" (null).
    const price = form.price.trim() === '' ? null : form.price.trim()

    try {
      if (product) {
        // PATCH: only what changed is sent; a cleared price is sent as null.
        await updateProduct({
          product_id: product.product_id,
          name: form.name !== product.name ? form.name : undefined,
          description: form.description !== product.description ? form.description : undefined,
          price: price !== product.price ? price : undefined,
          image: form.image ?? undefined,
        }).unwrap()
        showSuccess('Product updated')
      } else {
        await createProduct({ name: form.name, description: form.description, price, image: form.image! }).unwrap()
        showSuccess('Product added')
      }
      onClose()
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const isSaving = isCreating || isUpdating

  return (
    <form onSubmit={handleSubmit} noValidate>
      <InputGroup label="Product Name" error={errors.name}>
        <input className="form-control" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
      </InputGroup>
      <InputGroup label="Description" error={errors.description}>
        <textarea
          className="form-control"
          rows={product ? 4 : 2}
          value={form.description}
          onChange={(event) => setForm({ ...form, description: event.target.value })}
        />
      </InputGroup>
      <InputGroup label="Price ($)" error={errors.price}>
        <input
          className="form-control"
          inputMode="decimal"
          placeholder={product ? 'Leave empty for Price on Request' : 'Price (leave empty if not set)'}
          value={form.price}
          onChange={(event) => setForm({ ...form, price: event.target.value })}
        />
      </InputGroup>

      {product ? (
        <div className="mb-3">
          <div className="form-label">Current Image</div>
          <img loading="lazy" src={product.image_url} alt={product.name} className="h-37.5 rounded-lg object-cover" />
        </div>
      ) : (
        <div className="mb-3 rounded-md border-l-4 border-[#0dcaf0] bg-[#e7f8fc] px-3 py-2 text-sm text-[#055160]">
          <strong>Recommended Image Size:</strong> 1200 × 800 pixels
        </div>
      )}
      <InputGroup label={product ? 'New Image (optional)' : 'Image'} error={errors.image}>
        <ImageFileInput onChange={(image) => setForm({ ...form, image })} />
      </InputGroup>
      {product && <small className="-mt-2 mb-3 block text-[#6c757d]">Recommended size: 1200 × 800 px. Leave empty to keep current image.</small>}

      <div className="-mx-4 -mb-4 flex justify-end gap-2 border-t border-[#dee2e6] p-3">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className={product ? 'btn btn-primary' : 'btn btn-danger'} disabled={isSaving}>
          {isSaving ? 'Saving...' : product ? 'Update Product' : 'Add Product'}
        </button>
      </div>
    </form>
  )
}
