import { createApiError } from '../client'
import { clearStoredToken, getStoredToken, setStoredToken } from '../config'
import { distanceMeters, toLeafletCoords } from '../../utils/swapCoords'
import {
  createInitialComplaints,
  createInitialNotifications,
  createInitialUsers,
} from './seedData'

const users = createInitialUsers()
const complaints = createInitialComplaints(users)
const notifications = createInitialNotifications(complaints, users)

let nextIdCounter = 1151
let nextUserCounter = 100
let nextNotifCounter = 100

export function delay(ms = 300) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role,
    language: user.language || 'en',
    email_notifications: Boolean(user.email_notifications),
  }
}

function getAuthenticatedUser() {
  const token = getStoredToken()
  if (!token || !token.startsWith('mock.')) {
    clearStoredToken()
    throw createApiError(401, 'Not authenticated')
  }
  const parts = token.split('.')
  const userId = parts[1]
  const user = users.find((u) => u.id === userId)
  if (!user) {
    clearStoredToken()
    throw createApiError(401, 'Invalid session token')
  }
  return user
}

function requireRole(allowedRoles) {
  const user = getAuthenticatedUser()
  if (!allowedRoles.includes(user.role)) {
    throw createApiError(403, 'You are not allowed to do this')
  }
  return user
}

function computeOverdue(complaint) {
  if (complaint.status === 'resolved') return false
  return Date.now() - new Date(complaint.created_at).getTime() > 72 * 3600 * 1000
}

function refreshOverdueFlag(complaint) {
  complaint.is_overdue = computeOverdue(complaint)
  return complaint
}

function paginate(list, page = 1, limit = 20) {
  const safeLimit = Math.max(1, Number(limit) || 20)
  const total = list.length
  const pages = Math.max(1, Math.ceil(total / safeLimit))
  const safePage = Math.min(Math.max(1, Number(page) || 1), pages)
  const start = (safePage - 1) * safeLimit
  return {
    items: list.slice(start, start + safeLimit),
    total,
    page: safePage,
    limit: safeLimit,
    pages,
  }
}

function pushNotification(userId, message, complaintId) {
  nextNotifCounter += 1
  notifications.unshift({
    id: `notif-${nextNotifCounter}`,
    user_id: userId,
    message,
    complaint_id: complaintId,
    read: false,
    created_at: new Date().toISOString(),
  })
}

function readFormValue(payload, key) {
  if (payload instanceof FormData) {
    return payload.get(key)
  }
  return payload?.[key]
}

async function fileToPreviewUrl(file, fallbackText = 'Uploaded+Photo') {
  if (!file) {
    return `https://placehold.co/800x500/e2e8f0/1e293b?text=${fallbackText}`
  }
  if (typeof file === 'string') return file
  if (file instanceof Blob) {
    const allowed = ['image/jpeg', 'image/png', 'image/webp']
    if (file.type && !allowed.includes(file.type)) {
      throw createApiError(400, 'Photo must be JPG, PNG, or WebP')
    }
    if (file.size > 5 * 1024 * 1024) {
      throw createApiError(400, 'Photo exceeds maximum size of 5 MB')
    }
    return URL.createObjectURL(file)
  }
  return `https://placehold.co/800x500/e2e8f0/1e293b?text=${fallbackText}`
}

export const mockDb = {
  // AUTH
  async register({ name, email, phone, password }) {
    await delay()
    if (!name?.trim()) throw createApiError(422, 'Name is required')
    if (!email?.trim()) throw createApiError(422, 'Email is required')
    if (!password || password.length < 6) {
      throw createApiError(422, 'Password must be at least 6 characters')
    }
    const normalizedEmail = email.trim().toLowerCase()
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw createApiError(400, 'An account with this email already exists')
    }
    nextUserCounter += 1
    const newUser = {
      id: `usr-citizen-${nextUserCounter}`,
      name: name.trim(),
      email: normalizedEmail,
      phone: phone?.trim() || '',
      password,
      role: 'citizen',
      language: 'en',
      email_notifications: true,
    }
    users.push(newUser)
    return {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
    }
  },

  async login(username, password) {
    await delay()
    const normalized = String(username || '').trim().toLowerCase()
    const user = users.find((u) => u.email.toLowerCase() === normalized)
    if (!user || user.password !== password) {
      throw createApiError(400, 'Invalid email or password')
    }
    const token = `mock.${user.id}.${Date.now()}`
    setStoredToken(token)
    return {
      access_token: token,
      token_type: 'bearer',
    }
  },

  async getMe() {
    await delay()
    const user = getAuthenticatedUser()
    return sanitizeUser(user)
  },

  async updateMe(payload) {
    await delay()
    const user = getAuthenticatedUser()
    if (payload.name !== undefined) {
      if (!String(payload.name).trim()) {
        throw createApiError(422, 'Name cannot be empty')
      }
      user.name = String(payload.name).trim()
    }
    if (payload.phone !== undefined) {
      user.phone = String(payload.phone).trim()
    }
    if (payload.language !== undefined) {
      if (!['en', 'kn'].includes(payload.language)) {
        throw createApiError(422, 'Unsupported language')
      }
      user.language = payload.language
    }
    if (payload.email_notifications !== undefined) {
      user.email_notifications = Boolean(payload.email_notifications)
    }
    return sanitizeUser(user)
  },

  async changePassword({ current_password, new_password }) {
    await delay()
    const user = getAuthenticatedUser()
    if (user.password !== current_password) {
      throw createApiError(400, 'Current password is incorrect')
    }
    if (!new_password || new_password.length < 6) {
      throw createApiError(422, 'New password must be at least 6 characters')
    }
    user.password = new_password
    return { message: 'Password updated successfully' }
  },

  // CITIZEN
  async createComplaint(formData) {
    await delay()
    const user = requireRole(['citizen'])
    const title = String(readFormValue(formData, 'title') || '').trim()
    const description = String(readFormValue(formData, 'description') || '').trim()
    const category = String(readFormValue(formData, 'category') || '').trim()
    const lat = Number(readFormValue(formData, 'lat'))
    const lng = Number(readFormValue(formData, 'lng'))
    const photo = readFormValue(formData, 'photo')

    if (!title) throw createApiError(422, 'Title is required')
    if (!description) throw createApiError(422, 'Description is required')
    if (!['garbage', 'illegal_dumping', 'overflowing_bin'].includes(category)) {
      throw createApiError(422, 'Invalid complaint category')
    }
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      throw createApiError(422, 'Valid GPS coordinates are required')
    }
    if (!photo) throw createApiError(422, 'A photo is required')

    const photoUrl = await fileToPreviewUrl(photo, 'Before+Photo')
    const id = `CMP-${nextIdCounter}`
    nextIdCounter += 1

    const address = await mockDb.reverseGeocodeInternal(lat, lng)
    const nowIso = new Date().toISOString()

    const newComplaint = {
      id,
      title,
      description,
      category,
      photos: [photoUrl],
      after_photo: null,
      location: {
        type: 'Point',
        coordinates: [lng, lat],
      },
      address,
      status: 'submitted',
      status_history: [
        {
          status: 'submitted',
          by: user.id,
          by_name: user.name,
          note: 'Complaint submitted by citizen.',
          at: nowIso,
        },
      ],
      created_at: nowIso,
      resolved_at: null,
      is_overdue: false,
      ai_check: {
        is_garbage: true,
        confidence: 0.91,
      },
      citizen: { id: user.id, name: user.name },
      assigned_crew: null,
      crew_note: null,
      feedback: null,
    }

    complaints.unshift(newComplaint)
    const admins = users.filter((u) => u.role === 'admin')
    admins.forEach((a) => {
      pushNotification(
        a.id,
        `New ${category.replace('_', ' ')} complaint ${id} reported by ${user.name}.`,
        id
      )
    })

    return newComplaint
  },

  async getMyComplaints({ status = '', page = 1, limit = 20 } = {}) {
    await delay()
    const user = requireRole(['citizen'])
    let filtered = complaints
      .map(refreshOverdueFlag)
      .filter((c) => c.citizen.id === user.id)
    if (status) {
      filtered = filtered.filter((c) => c.status === status)
    }
    return paginate(filtered, page, limit)
  },

  async getComplaintById(id) {
    await delay()
    const user = getAuthenticatedUser()
    const item = complaints.find((c) => c.id === id)
    if (!item) throw createApiError(404, 'Complaint not found')
    if (user.role === 'citizen' && item.citizen.id !== user.id) {
      throw createApiError(403, 'You are not allowed to do this')
    }
    return refreshOverdueFlag(item)
  },

  async getNearbyComplaints({ lat, lng, radius_m = 500 }) {
    await delay()
    requireRole(['citizen'])
    const targetLat = Number(lat)
    const targetLng = Number(lng)
    const radius = Number(radius_m) || 500

    return complaints
      .map(refreshOverdueFlag)
      .filter((c) => {
        if (c.status === 'resolved') return false
        const [cLat, cLng] = toLeafletCoords(c.location.coordinates)
        return distanceMeters(targetLat, targetLng, cLat, cLng) <= radius
      })
      .slice(0, 5)
  },

  async submitFeedback(id, { rating, comment }) {
    await delay()
    const user = requireRole(['citizen'])
    const item = complaints.find((c) => c.id === id)
    if (!item) throw createApiError(404, 'Complaint not found')
    if (item.citizen.id !== user.id) {
      throw createApiError(403, 'You are not allowed to do this')
    }
    if (item.status !== 'resolved') {
      throw createApiError(400, 'Feedback can only be submitted after resolution')
    }
    if (item.feedback) {
      throw createApiError(400, 'Feedback has already been submitted for this complaint')
    }
    const numericRating = Number(rating)
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      throw createApiError(422, 'Rating must be between 1 and 5')
    }
    item.feedback = {
      rating: numericRating,
      comment: String(comment || '').trim(),
    }
    return item
  },

  async checkPhoto(formData) {
    await delay()
    requireRole(['citizen'])
    const file = readFormValue(formData, 'photo')
    if (!file) throw createApiError(422, 'Photo file is required')
    await fileToPreviewUrl(file)
    const fileName = (file.name || '').toLowerCase()
    const looksUnclear = fileName.includes('blank') || fileName.includes('selfie')
    if (looksUnclear) {
      return {
        is_garbage: false,
        confidence: 0.34,
        label: 'unclear',
      }
    }
    return {
      is_garbage: true,
      confidence: 0.92,
      label: 'garbage',
    }
  },

  async reverseGeocodeInternal(lat, lng) {
    const numLat = Number(lat)
    const numLng = Number(lng)
    const wards = [
      { name: 'KR Market, Chickpet', lat: 12.9634, lng: 77.5775 },
      { name: 'Koramangala 4th Block', lat: 12.9352, lng: 77.6245 },
      { name: 'Indiranagar 100 Feet Road', lat: 12.9784, lng: 77.6408 },
      { name: 'Jayanagar 4th Block', lat: 12.925, lng: 77.5938 },
      { name: 'Malleswaram 8th Cross', lat: 13.0035, lng: 77.5685 },
      { name: 'HSR Layout Sector 2', lat: 12.9121, lng: 77.6446 },
    ]
    let nearest = wards[0]
    let bestDist = Infinity
    for (const w of wards) {
      const d = distanceMeters(numLat, numLng, w.lat, w.lng)
      if (d < bestDist) {
        bestDist = d
        nearest = w
      }
    }
    return `Near ${nearest.name}, Bengaluru (${numLat.toFixed(4)}, ${numLng.toFixed(4)})`
  },

  async reverseGeocode(lat, lng) {
    await delay()
    requireRole(['citizen', 'admin', 'crew'])
    const address = await mockDb.reverseGeocodeInternal(lat, lng)
    return { address }
  },

  // ADMIN
  async getAdminComplaints({
    status = '',
    category = '',
    q = '',
    from = '',
    to = '',
    sort = 'newest',
    overdue = false,
    page = 1,
    limit = 20,
  } = {}) {
    await delay()
    requireRole(['admin'])

    let list = complaints.map(refreshOverdueFlag)
    if (status) list = list.filter((c) => c.status === status)
    if (category) list = list.filter((c) => c.category === category)
    if (overdue === true || overdue === 'true') {
      list = list.filter((c) => c.is_overdue)
    }
    if (q?.trim()) {
      const term = q.trim().toLowerCase()
      list = list.filter(
        (c) =>
          c.id.toLowerCase().includes(term) ||
          c.title.toLowerCase().includes(term) ||
          c.address.toLowerCase().includes(term) ||
          c.citizen.name.toLowerCase().includes(term)
      )
    }
    if (from) {
      const fromMs = new Date(from).getTime()
      list = list.filter((c) => new Date(c.created_at).getTime() >= fromMs)
    }
    if (to) {
      const toDate = new Date(to)
      toDate.setHours(23, 59, 59, 999)
      list = list.filter((c) => new Date(c.created_at).getTime() <= toDate.getTime())
    }

    list.sort((a, b) => {
      const diff = new Date(b.created_at) - new Date(a.created_at)
      return sort === 'oldest' ? -diff : diff
    })

    return paginate(list, page, limit)
  },

  async getCrews() {
    await delay()
    requireRole(['admin'])
    return users
      .filter((u) => u.role === 'crew')
      .map((crew) => {
        const crewComplaints = complaints.filter(
          (c) => c.assigned_crew?.id === crew.id
        )
        return {
          id: crew.id,
          name: crew.name,
          email: crew.email,
          phone: crew.phone,
          active_tasks: crewComplaints.filter(
            (c) => c.status === 'assigned' || c.status === 'in_progress'
          ).length,
          resolved_count: crewComplaints.filter((c) => c.status === 'resolved').length,
        }
      })
  },

  async createCrew({ name, email, phone, password }) {
    await delay()
    requireRole(['admin'])
    if (!name?.trim()) throw createApiError(422, 'Name is required')
    if (!email?.trim()) throw createApiError(422, 'Email is required')
    if (!password || password.length < 6) {
      throw createApiError(422, 'Password must be at least 6 characters')
    }
    const normalizedEmail = email.trim().toLowerCase()
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw createApiError(400, 'An account with this email already exists')
    }
    nextUserCounter += 1
    const crew = {
      id: `usr-crew-${nextUserCounter}`,
      name: name.trim(),
      email: normalizedEmail,
      phone: phone?.trim() || '',
      password,
      role: 'crew',
      language: 'en',
      email_notifications: true,
    }
    users.push(crew)
    return {
      id: crew.id,
      name: crew.name,
      email: crew.email,
      phone: crew.phone,
      active_tasks: 0,
      resolved_count: 0,
    }
  },

  async assignComplaint(id, { crew_id }) {
    await delay()
    const admin = requireRole(['admin'])
    const item = complaints.find((c) => c.id === id)
    if (!item) throw createApiError(404, 'Complaint not found')
    if (!['submitted', 'assigned'].includes(item.status)) {
      throw createApiError(
        400,
        'Crew can only be assigned while status is submitted or assigned'
      )
    }
    const crew = users.find((u) => u.id === crew_id && u.role === 'crew')
    if (!crew) throw createApiError(404, 'Crew member not found')

    const isReassign = item.status === 'assigned'
    item.status = 'assigned'
    item.assigned_crew = { id: crew.id, name: crew.name }
    item.status_history.push({
      status: 'assigned',
      by: admin.id,
      by_name: admin.name,
      note: isReassign
        ? `Reassigned to ${crew.name}.`
        : `Assigned to ${crew.name}.`,
      at: new Date().toISOString(),
    })

    pushNotification(
      crew.id,
      `${isReassign ? 'Reassigned' : 'New'} task ${item.id}: ${item.title}.`,
      item.id
    )
    pushNotification(
      item.citizen.id,
      `Your complaint ${item.id} has been assigned to ${crew.name}.`,
      item.id
    )

    return refreshOverdueFlag(item)
  },

  async getAnalyticsSummary() {
    await delay()
    requireRole(['admin'])
    const list = complaints.map(refreshOverdueFlag)

    const by_status = {
      submitted: 0,
      assigned: 0,
      in_progress: 0,
      resolved: 0,
    }
    const categoryCounts = {
      garbage: 0,
      illegal_dumping: 0,
      overflowing_bin: 0,
    }

    let resolvedHoursSum = 0
    let resolvedCount = 0
    let overdue_count = 0

    for (const c of list) {
      by_status[c.status] = (by_status[c.status] || 0) + 1
      categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1
      if (c.is_overdue) overdue_count += 1
      if (c.status === 'resolved' && c.resolved_at) {
        const hrs =
          (new Date(c.resolved_at).getTime() - new Date(c.created_at).getTime()) /
          3600000
        resolvedHoursSum += Math.max(1, hrs)
        resolvedCount += 1
      }
    }

    // Build last 30 days trend
    const trendMap = new Map()
    const today = new Date()
    for (let d = 29; d >= 0; d -= 1) {
      const dt = new Date(today)
      dt.setDate(today.getDate() - d)
      const key = dt.toISOString().slice(0, 10)
      trendMap.set(key, 0)
    }
    for (const c of list) {
      const key = c.created_at.slice(0, 10)
      if (trendMap.has(key)) {
        trendMap.set(key, trendMap.get(key) + 1)
      }
    }

    const crew_performance = users
      .filter((u) => u.role === 'crew')
      .map((crew) => {
        const resolved = list.filter(
          (c) => c.assigned_crew?.id === crew.id && c.status === 'resolved'
        )
        const totalHrs = resolved.reduce((acc, c) => {
          const hrs =
            (new Date(c.resolved_at).getTime() - new Date(c.created_at).getTime()) /
            3600000
          return acc + Math.max(1, hrs)
        }, 0)
        return {
          crew_id: crew.id,
          name: crew.name,
          resolved: resolved.length,
          avg_hours: resolved.length
            ? Number((totalHrs / resolved.length).toFixed(1))
            : 0,
        }
      })

    return {
      total: list.length,
      by_status,
      by_category: Object.entries(categoryCounts).map(([category, count]) => ({
        category,
        count,
      })),
      avg_resolution_hours: resolvedCount
        ? Number((resolvedHoursSum / resolvedCount).toFixed(1))
        : 0,
      overdue_count,
      trend: Array.from(trendMap.entries()).map(([date, count]) => ({
        date,
        count,
      })),
      crew_performance,
    }
  },

  async getHotspots() {
    await delay()
    requireRole(['admin'])
    // Group complaints within ~0.015 deg grid cells (~1.5km)
    const buckets = new Map()
    for (const c of complaints) {
      const [lat, lng] = toLeafletCoords(c.location.coordinates)
      const cellLat = Math.round(lat * 80) / 80
      const cellLng = Math.round(lng * 80) / 80
      const key = `${cellLat},${cellLng}`
      const entry = buckets.get(key) || { latSum: 0, lngSum: 0, count: 0 }
      entry.latSum += lat
      entry.lngSum += lng
      entry.count += 1
      buckets.set(key, entry)
    }

    return Array.from(buckets.values())
      .map((b) => ({
        lat: Number((b.latSum / b.count).toFixed(5)),
        lng: Number((b.lngSum / b.count).toFixed(5)),
        count: b.count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
  },

  async getAdminMap({ status = '', category = '' } = {}) {
    await delay()
    requireRole(['admin'])
    let list = complaints.map(refreshOverdueFlag)
    if (status) list = list.filter((c) => c.status === status)
    if (category) list = list.filter((c) => c.category === category)

    return list.map((c) => {
      const [lat, lng] = toLeafletCoords(c.location.coordinates)
      return {
        id: c.id,
        title: c.title,
        category: c.category,
        status: c.status,
        lat,
        lng,
        photo: c.photos[0],
        created_at: c.created_at,
        is_overdue: c.is_overdue,
      }
    })
  },

  async exportComplaintsCsv({ status = '', from = '', to = '' } = {}) {
    await delay()
    requireRole(['admin'])
    let list = complaints.map(refreshOverdueFlag)
    if (status) list = list.filter((c) => c.status === status)
    if (from) {
      const fromMs = new Date(from).getTime()
      list = list.filter((c) => new Date(c.created_at).getTime() >= fromMs)
    }
    if (to) {
      const toDate = new Date(to)
      toDate.setHours(23, 59, 59, 999)
      list = list.filter((c) => new Date(c.created_at).getTime() <= toDate.getTime())
    }

    const header = [
      'ID',
      'Title',
      'Category',
      'Status',
      'Overdue',
      'Address',
      'Citizen',
      'Assigned Crew',
      'Created At',
      'Resolved At',
    ]
    const escapeCell = (val) =>
      `"${String(val ?? '').replaceAll('"', '""')}"`

    const rows = list.map((c) =>
      [
        c.id,
        c.title,
        c.category,
        c.status,
        c.is_overdue ? 'Yes' : 'No',
        c.address,
        c.citizen?.name || '',
        c.assigned_crew?.name || 'Unassigned',
        c.created_at,
        c.resolved_at || '',
      ]
        .map(escapeCell)
        .join(',')
    )

    const csvString = [header.join(','), ...rows].join('\n')
    return new Blob([csvString], { type: 'text/csv;charset=utf-8;' })
  },

  // CREW
  async getCrewTasks({ status = '', page = 1, limit = 20 } = {}) {
    await delay()
    const crew = requireRole(['crew'])
    let list = complaints
      .map(refreshOverdueFlag)
      .filter((c) => c.assigned_crew?.id === crew.id)
    if (status) {
      list = list.filter((c) => c.status === status)
    }
    return paginate(list, page, limit)
  },

  async updateCrewTaskStatus(id, formData) {
    await delay()
    const crew = requireRole(['crew'])
    const item = complaints.find((c) => c.id === id)
    if (!item) throw createApiError(404, 'Task not found')
    if (item.assigned_crew?.id !== crew.id) {
      throw createApiError(403, 'You are not allowed to do this')
    }

    const newStatus = String(readFormValue(formData, 'new_status') || '').trim()
    const note = String(readFormValue(formData, 'note') || '').trim()
    const afterPhoto = readFormValue(formData, 'after_photo')

    if (newStatus === 'in_progress') {
      if (item.status !== 'assigned') {
        throw createApiError(400, 'Only assigned tasks can move to In Progress')
      }
      item.status = 'in_progress'
      item.status_history.push({
        status: 'in_progress',
        by: crew.id,
        by_name: crew.name,
        note: note || 'Crew started work on site.',
        at: new Date().toISOString(),
      })
      pushNotification(
        item.citizen.id,
        `Crew started work on your complaint ${item.id}.`,
        item.id
      )
      return refreshOverdueFlag(item)
    }

    if (newStatus === 'resolved') {
      if (item.status !== 'in_progress') {
        throw createApiError(400, 'Task must be In Progress before marking Resolved')
      }
      if (!afterPhoto) {
        throw createApiError(422, 'An after photo is required to resolve a task')
      }
      const afterPhotoUrl = await fileToPreviewUrl(afterPhoto, 'After+Cleanup')
      const nowIso = new Date().toISOString()
      item.status = 'resolved'
      item.resolved_at = nowIso
      item.after_photo = afterPhotoUrl
      item.crew_note = note || 'Area cleaned and verified.'
      item.is_overdue = false
      item.status_history.push({
        status: 'resolved',
        by: crew.id,
        by_name: crew.name,
        note: item.crew_note,
        at: nowIso,
      })
      pushNotification(
        item.citizen.id,
        `Your complaint ${item.id} is resolved! View the after photo and rate the service.`,
        item.id
      )
      return item
    }

    throw createApiError(422, 'Invalid status transition')
  },

  // NOTIFICATIONS
  async getNotifications(limit = 20) {
    await delay(150)
    const user = getAuthenticatedUser()
    const userNotifs = notifications.filter((n) => n.user_id === user.id)
    const unread_count = userNotifs.filter((n) => !n.read).length
    return {
      items: userNotifs.slice(0, limit),
      unread_count,
    }
  },

  async markNotificationRead(id) {
    await delay(120)
    const user = getAuthenticatedUser()
    const notif = notifications.find((n) => n.id === id && n.user_id === user.id)
    if (!notif) throw createApiError(404, 'Notification not found')
    notif.read = true
    return notif
  },

  async markAllNotificationsRead() {
    await delay(120)
    const user = getAuthenticatedUser()
    notifications.forEach((n) => {
      if (n.user_id === user.id) n.read = true
    })
    return { ok: true }
  },

  // PUBLIC
  async getPublicStats() {
    await delay()
    const list = complaints.map(refreshOverdueFlag)
    const resolved = list.filter((c) => c.status === 'resolved' && c.resolved_at)
    const totalHours = resolved.reduce((sum, c) => {
      const hrs =
        (new Date(c.resolved_at).getTime() - new Date(c.created_at).getTime()) /
        3600000
      return sum + Math.max(1, hrs)
    }, 0)

    return {
      total: list.length,
      resolved: resolved.length,
      avg_resolution_hours: resolved.length
        ? Number((totalHours / resolved.length).toFixed(1))
        : 0,
      active_crews: users.filter((u) => u.role === 'crew').length,
    }
  },

  async getPublicMap() {
    await delay()
    return complaints.map((c) => {
      const [lat, lng] = toLeafletCoords(c.location.coordinates)
      return {
        lat,
        lng,
        status: c.status,
        category: c.category,
      }
    })
  },
}
