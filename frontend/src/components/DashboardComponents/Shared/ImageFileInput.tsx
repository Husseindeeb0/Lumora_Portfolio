interface ImageFileInputProps {
  onChange: (file: File | null) => void
  className?: string
}

/** A file input that accepts the image types the backend allows (JPG, PNG, WEBP). */
export default function ImageFileInput({ onChange, className = 'form-control' }: ImageFileInputProps) {
  return (
    <input
      type="file"
      accept="image/jpeg,image/png,image/webp"
      className={className}
      onChange={(event) => onChange(event.target.files?.[0] ?? null)}
    />
  )
}
