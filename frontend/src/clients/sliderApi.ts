import { api, toFormData } from '../store'
import type { ItemResponse, ListResponse } from '../types/sharedTypes'
import type { CreateSliderRequest, ReorderSlidersRequest, Slider, SliderType, UpdateSliderRequest } from '../types/sliderTypes'

/** SliderController: desktop and mobile slider images. */
export const sliderApi = api.injectEndpoints({
  endpoints: (build) => ({
    getSliders: build.query<Slider[], SliderType>({
      query: (type) => ({ url: 'sliders', params: { type } }),
      transformResponse: (response: ListResponse<Slider>) => response.data,
      providesTags: ['Slider'],
    }),
    createSlider: build.mutation<Slider, CreateSliderRequest>({
      query: (body) => ({ url: 'sliders', method: 'POST', body: toFormData({ ...body }) }),
      transformResponse: (response: ItemResponse<Slider>) => response.data,
      invalidatesTags: ['Slider'],
    }),
    updateSlider: build.mutation<Slider, UpdateSliderRequest>({
      query: ({ slider_id, image }) => ({ url: `sliders/${slider_id}`, method: 'POST', body: toFormData({ image }, 'PUT') }),
      transformResponse: (response: ItemResponse<Slider>) => response.data,
      invalidatesTags: ['Slider'],
    }),
    reorderSliders: build.mutation<Slider[], ReorderSlidersRequest>({
      query: (body) => ({ url: 'sliders/order', method: 'PUT', body }),
      transformResponse: (response: ListResponse<Slider>) => response.data,
      invalidatesTags: ['Slider'],
    }),
    deleteSlider: build.mutation<void, number>({
      query: (sliderId) => ({ url: `sliders/${sliderId}`, method: 'DELETE' }),
      invalidatesTags: ['Slider'],
    }),
  }),
})

export const {
  useGetSlidersQuery,
  useCreateSliderMutation,
  useUpdateSliderMutation,
  useReorderSlidersMutation,
  useDeleteSliderMutation,
} = sliderApi
