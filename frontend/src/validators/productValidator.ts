import { image, requiredText, type FormErrors } from './sharedValidator'

export interface ProductForm {
  name: string
  description: string
  price: string
  image: File | null
}

/** Mirrors StoreProductRequest (image required) and UpdateProductRequest. An empty price = "Price on Request". */
export function validateProduct(form: ProductForm, isNew: boolean): FormErrors<ProductForm> {
  const price = form.price.trim()

  return {
    name: requiredText(form.name, 'Product name', 100),
    description: requiredText(form.description, 'Description', 1000),
    price:
      price === '' || /^\d{1,8}(\.\d{1,2})?$/.test(price)
        ? undefined
        : 'The price must be a positive number with at most 2 decimals.',
    image: image(form.image, 'Image', isNew),
  }
}
