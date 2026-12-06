export const STATUS_CONFIG = {
  submitted: {
    key: 'submitted',
    label: 'Submitted',
    textColor: '#B91C1C',
    bgColor: '#FEE2E2',
    pinColor: '#DC2626',
  },
  assigned: {
    key: 'assigned',
    label: 'Assigned',
    textColor: '#C2410C',
    bgColor: '#FFEDD5',
    pinColor: '#EA580C',
  },
  in_progress: {
    key: 'in_progress',
    label: 'In Progress',
    textColor: '#A16207',
    bgColor: '#FEF9C3',
    pinColor: '#CA8A04',
  },
  resolved: {
    key: 'resolved',
    label: 'Resolved',
    textColor: '#15803D',
    bgColor: '#DCFCE7',
    pinColor: '#16A34A',
  },
}

export const STATUS_ORDER = ['submitted', 'assigned', 'in_progress', 'resolved']

export const CATEGORY_CONFIG = {
  garbage: {
    key: 'garbage',
    label: 'Garbage',
  },
  illegal_dumping: {
    key: 'illegal_dumping',
    label: 'Illegal Dumping',
  },
  overflowing_bin: {
    key: 'overflowing_bin',
    label: 'Overflowing Bin',
  },
}

export const CATEGORY_KEYS = ['garbage', 'illegal_dumping', 'overflowing_bin']

export function getStatusMeta(status) {
  return STATUS_CONFIG[status] || STATUS_CONFIG.submitted
}

export function getCategoryLabel(category) {
  return CATEGORY_CONFIG[category]?.label || category
}
