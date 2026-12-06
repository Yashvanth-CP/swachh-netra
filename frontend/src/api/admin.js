import client from './client'
import { USE_MOCK } from './config'
import { mockDb } from './mock/mockDb'
import { runMock } from './mockRunner'

export async function getAdminComplaints(params = {}) {
  if (USE_MOCK) {
    return runMock(() => mockDb.getAdminComplaints(params))
  }
  const cleanParams = {}
  for (const [k, v] of Object.entries(params)) {
    if (v !== '' && v !== undefined && v !== null && v !== false) {
      cleanParams[k] = v
    }
  }
  const { data } = await client.get('/admin/complaints', { params: cleanParams })
  return data
}

export async function getCrews() {
  if (USE_MOCK) {
    return runMock(() => mockDb.getCrews())
  }
  const { data } = await client.get('/admin/crews')
  return data
}

export async function createCrew(payload) {
  if (USE_MOCK) {
    return runMock(() => mockDb.createCrew(payload))
  }
  const { data } = await client.post('/admin/crews', payload)
  return data
}

export async function assignComplaint(id, payload) {
  if (USE_MOCK) {
    return runMock(() => mockDb.assignComplaint(id, payload))
  }
  const { data } = await client.patch(`/admin/complaints/${id}/assign`, payload)
  return data
}

export async function getAnalyticsSummary() {
  if (USE_MOCK) {
    return runMock(() => mockDb.getAnalyticsSummary())
  }
  const { data } = await client.get('/admin/analytics/summary')
  return data
}

export async function getHotspots() {
  if (USE_MOCK) {
    return runMock(() => mockDb.getHotspots())
  }
  const { data } = await client.get('/admin/analytics/hotspots')
  return data
}

export async function getAdminMap(params = {}) {
  if (USE_MOCK) {
    return runMock(() => mockDb.getAdminMap(params))
  }
  const cleanParams = {}
  if (params.status) cleanParams.status = params.status
  if (params.category) cleanParams.category = params.category
  const { data } = await client.get('/admin/map', { params: cleanParams })
  return data
}

export async function exportComplaintsCsv(params = {}) {
  let blob
  if (USE_MOCK) {
    blob = await runMock(() => mockDb.exportComplaintsCsv(params))
  } else {
    const cleanParams = {}
    for (const [k, v] of Object.entries(params)) {
      if (v) cleanParams[k] = v
    }
    const response = await client.get('/admin/export', {
      params: cleanParams,
      responseType: 'blob',
    })
    blob = response.data
  }

  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `swachh-netra-complaints-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
