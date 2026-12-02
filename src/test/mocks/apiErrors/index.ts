import { AxiosError, AxiosHeaders } from 'axios'
import type { AdsErrorDetailsType } from '@/types/ads'

const STATUS_TEXT: Record<number, string> = {
  400: 'Bad Request',
  404: 'Not Found',
  413: 'Payload Too Large',
  500: 'Internal Server Error',
}

export function makeApiError(status: number, data?: unknown) {
  const code = status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST
  const config = { headers: new AxiosHeaders() }
  const response = { status, statusText: STATUS_TEXT[status] ?? '', data, headers: {}, config }

  return new AxiosError(`Request failed with status code ${status}`, code, config, undefined, response)
}

export function makeValidationError(details: AdsErrorDetailsType[]) {
  return makeApiError(400, { error: 'validation_error', details })
}

export function makeInvalidJsonError() {
  return makeApiError(400, { error: 'invalid_json' })
}

export function makeNotFoundError() {
  return makeApiError(404, { error: 'not_found' })
}

export function makePayloadTooLargeError() {
  return makeApiError(413)
}

export function makeInternalError() {
  return makeApiError(500, { error: 'internal_error' })
}

/** Error thrown by axios when there is no response at all (server down, offline). */
export function makeNetworkError() {
  return new AxiosError('Network Error', AxiosError.ERR_NETWORK)
}
