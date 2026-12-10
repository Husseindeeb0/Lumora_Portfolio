export type SliderType = 'desktop' | 'mobile'

/** SliderResource. */
export interface Slider {
  slider_id: number
  type: SliderType
  image_url: string
  sort_order: number
}

/** POST /sliders (CreateSliderData). */
export interface CreateSliderRequest {
  type: SliderType
  image: File
}

/** PUT /sliders/{id}: replace the image. */
export interface UpdateSliderRequest {
  slider_id: number
  image: File
}

/** PUT /sliders/order: desktop and mobile sliders are ordered separately. */
export interface ReorderSlidersRequest {
  type: SliderType
  ids: number[]
}
