import { handleApiError } from './client'

export async function runMock(fn, { suppressToast = false } = {}) {
  try {
    return await fn()
  } catch (error) {
    handleApiError(error, { suppressToast })
    throw error
  }
}
