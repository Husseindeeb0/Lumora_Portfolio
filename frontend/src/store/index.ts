import { configureStore } from '@reduxjs/toolkit'
import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react'

/**
 * Every RTK Query tag. A query "provides" tags and a mutation "invalidates" them:
 * when a mutation invalidates a tag, every query that provided it fetches again by itself.
 */
export const TAG_TYPES = [
  'Me',
  'Admin',
  'Testimonial',
  'Inquiry',
  'SpaService',
  'ServiceBenefit',
  'GalleryImage',
  'Product',
  'TeamMember',
  'PageBanner',
  'HomeContent',
  'Slider',
  'WorkStep',
  'Stat',
  'ExtraService',
  'Phone',
  'ContactDetail',
  'SocialLink',
  'WorkingHour',
] as const

const LOGIN_PATH = '/dashboard/login'

function readCookie(name: string): string | null {
  const match = document.cookie.split('; ').find((row) => row.startsWith(`${name}=`))

  return match ? decodeURIComponent(match.split('=')[1]) : null
}

/**
 * Laravel Sanctum (cookie mode): every request sends the session cookie, and every request that
 * changes data sends the XSRF-TOKEN cookie back as the X-XSRF-TOKEN header.
 */
const rawBaseQuery = fetchBaseQuery({
  baseUrl: '/api',
  credentials: 'include',
  prepareHeaders: (headers) => {
    headers.set('Accept', 'application/json')
    const xsrfToken = readCookie('XSRF-TOKEN')
    if (xsrfToken) {
      headers.set('X-XSRF-TOKEN', xsrfToken)
    }

    return headers
  },
})

async function fetchCsrfCookie(): Promise<void> {
  await fetch('/sanctum/csrf-cookie', { credentials: 'include' })
}

const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extraOptions) => {
  const method = typeof args === 'string' ? 'GET' : (args.method ?? 'GET').toUpperCase()

  // The CSRF cookie is needed before the first request that changes data.
  if (method !== 'GET' && !readCookie('XSRF-TOKEN')) {
    await fetchCsrfCookie()
  }

  let result = await rawBaseQuery(args, api, extraOptions)

  // 419 = the CSRF token expired (e.g. a new session): get a fresh one and try once more.
  if (result.error?.status === 419) {
    await fetchCsrfCookie()
    result = await rawBaseQuery(args, api, extraOptions)
  }

  // 401 = the session ended: go back to the login page (except for the calls that check it). Only on the
  // dashboard: the public site never needs a login.
  const url = typeof args === 'string' ? args : args.url
  const onDashboard = window.location.pathname.startsWith('/dashboard')
  if (result.error?.status === 401 && onDashboard && !url.startsWith('auth/') && window.location.pathname !== LOGIN_PATH) {
    window.location.assign(LOGIN_PATH)
  }

  return result
}

/**
 * The one API object. Each file in src/clients adds the endpoints of one backend controller
 * with api.injectEndpoints, so all of them share this cache and these tags.
 */
export const api = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: TAG_TYPES,
  endpoints: () => ({}),
})

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

/**
 * Builds the body of a request that carries files. PHP reads files only on POST, so an edit with a file
 * is sent as POST with _method=PATCH (or PUT). Undefined values are left out ("not sent"); null is sent
 * as "" so Laravel turns it back into null ("clear it").
 */
export function toFormData(fields: Record<string, unknown>, method?: 'PATCH' | 'PUT'): FormData {
  const formData = new FormData()

  if (method) {
    formData.append('_method', method)
  }

  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined) {
      continue
    }

    if (value === null) {
      formData.append(key, '')
    } else if (value instanceof Blob) {
      formData.append(key, value)
    } else if (typeof value === 'boolean') {
      formData.append(key, value ? '1' : '0')
    } else {
      formData.append(key, String(value))
    }
  }

  return formData
}

/**
 * The message to show for a failed request (what unwrap() throws): Laravel's first validation error,
 * or its message.
 */
export function getErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    const { status, data: body } = error as FetchBaseQueryError
    const data = body as { message?: string; errors?: Record<string, string[]> } | undefined
    const firstError = data?.errors ? Object.values(data.errors)[0]?.[0] : undefined

    if (firstError) {
      return firstError
    }

    if (data?.message) {
      return data.message
    }

    if (status === 'FETCH_ERROR') {
      return 'Could not connect to the server.'
    }
  }

  return 'Something went wrong. Please try again.'
}
