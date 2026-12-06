import client from './client'
import { USE_MOCK } from './config'
import { mockDb } from './mock/mockDb'
import { runMock } from './mockRunner'

export async function getPublicStats() {
  if (USE_MOCK) {
    return runMock(() => mockDb.getPublicStats())
  }
  const { data } = await client.get('/public/stats')
  return data
}

export async function getPublicMap() {
  if (USE_MOCK) {
    return runMock(() => mockDb.getPublicMap())
  }
  const { data } = await client.get('/public/map')
  return data
}
