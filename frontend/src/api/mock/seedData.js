const BENGALURU_HOTSPOTS = [
  { area: 'KR Market, Chickpet', lat: 12.9634, lng: 77.5775 },
  { area: 'Koramangala 4th Block', lat: 12.9352, lng: 77.6245 },
  { area: 'Indiranagar 100 Feet Road', lat: 12.9784, lng: 77.6408 },
  { area: 'Shivajinagar Bus Stand', lat: 12.9857, lng: 77.6057 },
  { area: 'Whitefield Main Road', lat: 12.9698, lng: 77.7500 },
  { area: 'Jayanagar 4th Block', lat: 12.9250, lng: 77.5938 },
  { area: 'Malleswaram 8th Cross', lat: 13.0035, lng: 77.5685 },
  { area: 'BTM Layout 2nd Stage', lat: 12.9166, lng: 77.6101 },
  { area: 'Yelahanka New Town', lat: 13.1007, lng: 77.5963 },
  { area: 'HSR Layout Sector 2', lat: 12.9121, lng: 77.6446 },
  { area: 'Hebbal Ring Road', lat: 13.0358, lng: 77.5970 },
  { area: 'Electronic City Phase 1', lat: 12.8452, lng: 77.6602 },
]

const CATEGORIES = ['garbage', 'illegal_dumping', 'overflowing_bin']

const TITLES_BY_CATEGORY = {
  garbage: [
    'Uncollected household garbage bags on roadside',
    'Morning waste pile missed by collection van',
    'Decomposing organic waste near footpath',
    'Scattered plastic and kitchen waste along lane',
    'Delayed door-to-door collection pileup',
  ],
  illegal_dumping: [
    'Construction debris and waste dumped at corner',
    'Night-time commercial waste dumping near vacant plot',
    'Dumped mixed refuse blocking storm drain',
    'Unauthorized bulk waste pile behind market',
    'Illegal dumping of packaging and wet waste',
  ],
  overflowing_bin: [
    'Community twin bin overflowing onto pavement',
    'Public dustbin full since yesterday morning',
    'Overflowing green bin near bus stop',
    'Spilling municipal waste container at junction',
    'Park entrance bin overflowing with litter',
  ],
}

const DESCRIPTIONS = [
  'Waste has been accumulating here and causing foul smell for pedestrians and nearby shops.',
  'Collection vehicle did not clear this point during the morning round. Requesting prompt clearance.',
  'Stray animals are scattering the garbage across the street. Needs immediate crew attention.',
  'Near a residential school gate; hygienic clearance is urgently required.',
  'Stormwater drain nearby is at risk of clogging if this pile is not cleared soon.',
]

const CREW_NOTES = [
  'Cleared waste completely, swept surrounding pavement, and sanitized bin area.',
  'Loaded all mixed waste into compactor truck and disinfected the spot.',
  'Cleared debris and placed warning signage against illegal dumping.',
  'Emptied overflowing bin and replaced damaged liner bag.',
]

const FEEDBACK_COMMENTS = [
  'Quick response and clean clearance. Thank you to the crew.',
  'Area looks spotless now. Appreciate the timely update.',
  'Took slightly longer than expected, but the final cleanup was thorough.',
  'Very satisfied with the transparency and photo proof.',
  'Spot was cleaned properly and no odor remains.',
]

function makeRng(seed = 42026) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

export function createInitialUsers() {
  return [
    {
      id: 'usr-citizen-1',
      name: 'Ananya Rao',
      email: 'citizen@demo.com',
      phone: '+91 98450 11223',
      password: 'demo1234',
      role: 'citizen',
      language: 'en',
      email_notifications: true,
    },
    {
      id: 'usr-citizen-2',
      name: 'Karthik Shetty',
      email: 'karthik.citizen@demo.com',
      phone: '+91 98451 22334',
      password: 'demo1234',
      role: 'citizen',
      language: 'en',
      email_notifications: true,
    },
    {
      id: 'usr-citizen-3',
      name: 'Divya Murthy',
      email: 'divya.citizen@demo.com',
      phone: '+91 98452 33445',
      password: 'demo1234',
      role: 'citizen',
      language: 'kn',
      email_notifications: false,
    },
    {
      id: 'usr-admin-1',
      name: 'Rajesh Kulkarni',
      email: 'admin@demo.com',
      phone: '+91 99001 10001',
      password: 'demo1234',
      role: 'admin',
      language: 'en',
      email_notifications: true,
    },
    {
      id: 'usr-crew-1',
      name: 'Mahesh Gowda',
      email: 'crew@demo.com',
      phone: '+91 99002 20001',
      password: 'demo1234',
      role: 'crew',
      language: 'en',
      email_notifications: true,
    },
    {
      id: 'usr-crew-2',
      name: 'Suresh Naik',
      email: 'suresh.crew@demo.com',
      phone: '+91 99002 20002',
      password: 'demo1234',
      role: 'crew',
      language: 'en',
      email_notifications: true,
    },
    {
      id: 'usr-crew-3',
      name: 'Lakshmi Devi',
      email: 'lakshmi.crew@demo.com',
      phone: '+91 99002 20003',
      password: 'demo1234',
      role: 'crew',
      language: 'en',
      email_notifications: true,
    },
    {
      id: 'usr-crew-4',
      name: 'Prakash Kumar',
      email: 'prakash.crew@demo.com',
      phone: '+91 99002 20004',
      password: 'demo1234',
      role: 'crew',
      language: 'en',
      email_notifications: true,
    },
    {
      id: 'usr-crew-5',
      name: 'Ramesh Babu',
      email: 'ramesh.crew@demo.com',
      phone: '+91 99002 20005',
      password: 'demo1234',
      role: 'crew',
      language: 'en',
      email_notifications: true,
    },
  ]
}

export function createInitialComplaints(users) {
  const rng = makeRng(20261202)
  const now = Date.now()
  const citizens = users.filter((u) => u.role === 'citizen')
  const crews = users.filter((u) => u.role === 'crew')
  const admin = users.find((u) => u.role === 'admin')

  const complaints = []

  for (let i = 1; i <= 150; i += 1) {
    // Cluster ~75% in first 6 hotspots so hotspot analytics look realistic
    const hotspotPoolIndex =
      rng() < 0.72
        ? Math.floor(rng() * 6)
        : Math.floor(rng() * BENGALURU_HOTSPOTS.length)
    const hotspot = BENGALURU_HOTSPOTS[hotspotPoolIndex]

    // Jitter ~30m-400m inside cluster
    const lat = Number((hotspot.lat + (rng() - 0.5) * 0.008).toFixed(6))
    const lng = Number((hotspot.lng + (rng() - 0.5) * 0.008).toFixed(6))

    const category = CATEGORIES[Math.floor(rng() * CATEGORIES.length)]
    const titleList = TITLES_BY_CATEGORY[category]
    const title = titleList[Math.floor(rng() * titleList.length)]
    const description = DESCRIPTIONS[Math.floor(rng() * DESCRIPTIONS.length)]

    // Age up to 29 days
    const ageHours = Math.floor(rng() * 29 * 24) + 2
    const createdAtMs = now - ageHours * 3600 * 1000
    const createdAt = new Date(createdAtMs).toISOString()

    // Ensure citizen@demo.com and crew@demo.com get rich visible items
    const citizen =
      i <= 18
        ? citizens[0]
        : citizens[Math.floor(rng() * citizens.length)]

    // Status distribution: ~18% submitted, ~16% assigned, ~14% in_progress, ~52% resolved
    const r = rng()
    let status = 'resolved'
    if (i <= 4) status = 'submitted'
    else if (i <= 8) status = 'assigned'
    else if (i <= 12) status = 'in_progress'
    else if (i <= 18) status = 'resolved'
    else if (r < 0.18) status = 'submitted'
    else if (r < 0.34) status = 'assigned'
    else if (r < 0.48) status = 'in_progress'

    const assignedCrew =
      status === 'submitted'
        ? null
        : i <= 16 && i >= 5
          ? crews[0]
          : crews[Math.floor(rng() * crews.length)]

    const history = [
      {
        status: 'submitted',
        by: citizen.id,
        by_name: citizen.name,
        note: 'Complaint reported by citizen via Swachh Netra.',
        at: createdAt,
      },
    ]

    let resolvedAt = null
    let afterPhoto = null
    let crewNote = null
    let feedback = null

    if (status === 'assigned' || status === 'in_progress' || status === 'resolved') {
      const assignedMs = Math.min(now - 3600 * 1000, createdAtMs + (2 + Math.floor(rng() * 10)) * 3600 * 1000)
      history.push({
        status: 'assigned',
        by: admin.id,
        by_name: admin.name,
        note: `Assigned to ${assignedCrew.name}.`,
        at: new Date(assignedMs).toISOString(),
      })

      if (status === 'in_progress' || status === 'resolved') {
        const progressMs = Math.min(now - 1800 * 1000, assignedMs + (2 + Math.floor(rng() * 14)) * 3600 * 1000)
        history.push({
          status: 'in_progress',
          by: assignedCrew.id,
          by_name: assignedCrew.name,
          note: 'Crew reached site and started cleanup.',
          at: new Date(progressMs).toISOString(),
        })

        if (status === 'resolved') {
          const resolveDelayHrs = 3 + Math.floor(rng() * 36)
          const resolvedMs = Math.min(now - 900 * 1000, progressMs + resolveDelayHrs * 3600 * 1000)
          resolvedAt = new Date(resolvedMs).toISOString()
          crewNote = CREW_NOTES[Math.floor(rng() * CREW_NOTES.length)]
          afterPhoto = `https://placehold.co/800x500/dcfce7/15803d?text=After+Cleanup+%23${i}`
          history.push({
            status: 'resolved',
            by: assignedCrew.id,
            by_name: assignedCrew.name,
            note: crewNote,
            at: resolvedAt,
          })

          // Leave feedback on ~65% of resolved items (keep #13, #14 without feedback for demo testing)
          if (i !== 13 && i !== 14 && rng() < 0.65) {
            feedback = {
              rating: 4 + Math.floor(rng() * 2),
              comment: FEEDBACK_COMMENTS[Math.floor(rng() * FEEDBACK_COMMENTS.length)],
            }
          }
        }
      }
    }

    const isOverdue = status !== 'resolved' && now - createdAtMs > 72 * 3600 * 1000
    const streetNum = 10 + Math.floor(rng() * 89)
    const confidence = Number((0.82 + rng() * 0.16).toFixed(2))

    complaints.push({
      id: `CMP-${String(1000 + i)}`,
      title,
      description,
      category,
      photos: [
        `https://placehold.co/800x500/e2e8f0/1e293b?text=Before+Photo+%23${i}`,
      ],
      after_photo: afterPhoto,
      location: {
        type: 'Point',
        coordinates: [lng, lat],
      },
      address: `${streetNum} Main Road, ${hotspot.area}, Bengaluru`,
      status,
      status_history: history,
      created_at: createdAt,
      resolved_at: resolvedAt,
      is_overdue: isOverdue,
      ai_check: {
        is_garbage: true,
        confidence,
      },
      citizen: {
        id: citizen.id,
        name: citizen.name,
      },
      assigned_crew: assignedCrew
        ? { id: assignedCrew.id, name: assignedCrew.name }
        : null,
      crew_note: crewNote,
      feedback,
    })
  }

  // Sort newest first by default
  complaints.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  return complaints
}

export function createInitialNotifications(complaints, users) {
  const now = Date.now()
  const citizen = users.find((u) => u.email === 'citizen@demo.com')
  const crew = users.find((u) => u.email === 'crew@demo.com')
  const admin = users.find((u) => u.email === 'admin@demo.com')

  const citizenResolved = complaints.find(
    (c) => c.citizen.id === citizen.id && c.status === 'resolved'
  )
  const citizenProgress = complaints.find(
    (c) => c.citizen.id === citizen.id && c.status === 'in_progress'
  )
  const crewTask = complaints.find(
    (c) => c.assigned_crew?.id === crew.id && c.status === 'assigned'
  )
  const overdueItem = complaints.find((c) => c.is_overdue)

  const list = []

  if (citizenResolved) {
    list.push({
      id: 'notif-1',
      user_id: citizen.id,
      message: `Your complaint ${citizenResolved.id} has been resolved. Share your feedback!`,
      complaint_id: citizenResolved.id,
      read: false,
      created_at: new Date(now - 25 * 60 * 1000).toISOString(),
    })
  }
  if (citizenProgress) {
    list.push({
      id: 'notif-2',
      user_id: citizen.id,
      message: `Crew started cleanup on your complaint ${citizenProgress.id}.`,
      complaint_id: citizenProgress.id,
      read: false,
      created_at: new Date(now - 2 * 3600 * 1000).toISOString(),
    })
  }
  if (crewTask) {
    list.push({
      id: 'notif-3',
      user_id: crew.id,
      message: `New task assigned: ${crewTask.title} (${crewTask.id}).`,
      complaint_id: crewTask.id,
      read: false,
      created_at: new Date(now - 45 * 60 * 1000).toISOString(),
    })
  }
  if (overdueItem) {
    list.push({
      id: 'notif-4',
      user_id: admin.id,
      message: `Overdue alert: ${overdueItem.id} has exceeded 72 hours without resolution.`,
      complaint_id: overdueItem.id,
      read: false,
      created_at: new Date(now - 35 * 60 * 1000).toISOString(),
    })
  }

  return list
}
