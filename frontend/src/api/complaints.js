import client from './client'
import { USE_MOCK } from './config'
import { mockDb } from './mock/mockDb'
import { runMock } from './mockRunner'

export async function createComplaint(formData, onProgress) {
  if (USE_MOCK) {
    if (onProgress) onProgress(35)
    const result = await runMock(() => mockDb.createComplaint(formData))
    if (onProgress) onProgress(100)
    return result
  }
  const { data } = await client.post('/complaints', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (evt) => {
      if (onProgress && evt.total) {
        onProgress(Math.round((evt.loaded * 100) / evt.total))
      }
    },
  })
  return data
}

export async function getMyComplaints(params = {}) {
  if (USE_MOCK) {
    return runMock(() => mockDb.getMyComplaints(params))
  }
  const query = {}
  if (params.status) query.status = params.status
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit
  const { data } = await client.get('/complaints/my', { params: query })
  return data
}

export async function getComplaintById(id) {
  if (USE_MOCK) {
    return runMock(() => mockDb.getComplaintById(id))
  }
  const { data } = await client.get(`/complaints/${id}`)
  return data
}

export async function getNearbyComplaints({ lat, lng, radius_m = 500 }) {
  if (USE_MOCK) {
    return runMock(() => mockDb.getNearbyComplaints({ lat, lng, radius_m }))
  }
  const { data } = await client.get('/complaints/nearby', {
    params: { lat, lng, radius_m },
  })
  return data
}

export async function submitFeedback(id, payload) {
  if (USE_MOCK) {
    return runMock(() => mockDb.submitFeedback(id, payload))
  }
  const { data } = await client.post(`/complaints/${id}/feedback`, payload)
  return data
}
