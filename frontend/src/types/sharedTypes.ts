/** A list answer from Laravel's API Resources: { data: [...] }. */
export interface ListResponse<T> {
  data: T[]
}

/** One item from Laravel's API Resources: { data: {...} }. */
export interface ItemResponse<T> {
  data: T
}

/** A paginated list from Laravel: { data, links, meta }. */
export interface PaginatedResponse<T> {
  data: T[]
  links: {
    first: string | null
    last: string | null
    prev: string | null
    next: string | null
  }
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
    from: number | null
    to: number | null
  }
}

/** The body of PUT /<resource>/order. */
export interface ReorderRequest {
  ids: number[]
}

/** A short message answer, e.g. after the public forms. */
export interface MessageResponse {
  message: string
}
