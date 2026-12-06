import client from './client'
import { USE_MOCK } from './config'
import { mockDb } from './mock/mockDb'
import { runMock } from './mockRunner'

export async function getCrewTasks(params = {}) {
  if (USE_MOCK) {
    return runMock(() => mockDb.getCrewTasks(params))
  }
  const cleanParams = {}
  if (params.status) cleanParams.status = params.status
  if (params.page) cleanParams.page = params.page
  if (params.limit) cleanParams.limit = params.limit
  const { data } = await client.get('/crew/tasks', { params: cleanParams })
  return data
}

export async function updateCrewTaskStatus(id, formData) {
  if (USE_MOCK) {
    return runMock(() => mockDb.updateCrewTaskStatus(id, formData))
  }
  const { data } = await client.patch(`/crew/tasks/${id}/status`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}
