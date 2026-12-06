import client from './client'
import { USE_MOCK } from './config'
import { mockDb } from './mock/mockDb'
import { runMock } from './mockRunner'

export async function checkPhoto(file) {
  const formData = new FormData()
  formData.append('photo', file)

  if (USE_MOCK) {
    return runMock(() => mockDb.checkPhoto(formData), { suppressToast: true })
  }
  const { data } = await client.post('/ai/check-photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    suppressErrorToast: true,
  })
  return data
}

export async function reverseGeocode(lat, lng) {
  if (USE_MOCK) {
    return runMock(() => mockDb.reverseGeocode(lat, lng), { suppressToast: true })
  }
  const { data } = await client.get('/geo/reverse', {
    params: { lat, lng },
    suppressErrorToast: true,
  })
  return data
}
