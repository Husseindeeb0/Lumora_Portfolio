/** Field name => error message. An empty object means the form is valid. */
export type FormErrors<T> = Partial<Record<keyof T, string>>

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

/** Same limit as the backend (IMAGE_MAX_FILE_SIZE_KB). */
const MAX_IMAGE_BYTES = 1024 * 1024

export function hasErrors<T>(errors: FormErrors<T>): boolean {
  return Object.values(errors).some(Boolean)
}

export function requiredText(value: string | null | undefined, label: string, max: number): string | undefined {
  const text = (value ?? '').trim()

  if (text === '') {
    return `${label} is required.`
  }

  return text.length > max ? `${label} may not be longer than ${max} characters.` : undefined
}

export function optionalText(value: string | null | undefined, label: string, max: number): string | undefined {
  return (value ?? '').trim().length > max ? `${label} may not be longer than ${max} characters.` : undefined
}

export function email(value: string, label = 'Email'): string | undefined {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : `${label} must be a valid email address.`
}

/**
 * The browser checks the type and size; the backend also checks the real content and the width.
 */
export function image(file: File | null | undefined, label: string, required: boolean): string | undefined {
  if (!file) {
    return required ? `${label} is required.` : undefined
  }

  if (!IMAGE_TYPES.includes(file.type)) {
    return `${label} must be a JPG, PNG or WEBP image.`
  }

  return file.size > MAX_IMAGE_BYTES ? `${label} may not be larger than 1 MB.` : undefined
}
