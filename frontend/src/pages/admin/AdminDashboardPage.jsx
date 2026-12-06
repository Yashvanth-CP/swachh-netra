import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  Flame,
  Inbox,
  Wrench,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { getAnalyticsSummary, getHotspots } from '../../api/admin'
import { StatSkeleton, TableSkeleton } from '../../components/Skeletons'
import StatCard from '../../components/StatCard'
import {
  STATUS_ORDER,
  getCategoryLabel,
  getStatusMeta,
} from '../../utils/statusConfig'

function AdminDashboardPage() {
  const [summary, setSummary] = useState(null)
  const [hotspots, setHotspots] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([getAnalyticsSummary(), getHotspots()])
      .then(([summaryRes, hotspotsRes]) => {
        if (!active) return
        setSummary(summaryRes)
        setHotspots(hotspotsRes || [])
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <StatSkeleton count={4} />
        <TableSkeleton rows={5} />
      </div>
    )
  }

  const statusChartData = STATUS_ORDER.map((key) => {
    const meta = getStatusMeta(key)
    return {
      name: meta.label,
      value: summary?.by_status?.[key] ?? 0,
      color: meta.pinColor,
    }
  })

  const categoryChartData = (summary?.by_category || []).map((item) => ({
    name: getCategoryLabel(item.category),
    count: item.count,
  }))

  const trendData = (summary?.trend || []).map((d) => ({
    date: d.date.slice(5),
    count: d.count,
  }))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B]">
            Municipal Analytics Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Citywide waste grievance overview, 30-day trends, and crew throughput.
          </p>
        </div>

        <Link
          to="/admin/complaints"
          className="rounded-md bg-[#15803D] px-4 py-2 text-sm font-semibold text-white transition duration-150 hover:bg-[#166534]"
        >
          Manage Complaints
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <StatCard
          label="Total"
          value={summary?.total ?? 0}
          icon={FileText}
          tone="slate"
        />
        <StatCard
          label="Submitted"
          value={summary?.by_status?.submitted ?? 0}
          icon={Inbox}
          tone="red"
        />
        <StatCard
          label="In Progress"
          value={summary?.by_status?.in_progress ?? 0}
          icon={Wrench}
          tone="amber"
        />
        <StatCard
          label="Resolved"
          value={summary?.by_status?.resolved ?? 0}
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Overdue (>72h)"
          value={summary?.overdue_count ?? 0}
          icon={AlertTriangle}
          tone="red"
        />
        <StatCard
          label="Avg Resolution (hrs)"
          value={summary?.avg_resolution_hours ?? 0}
          icon={Clock}
          tone="blue"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="mb-4 text-base font-semibold text-[#1E293B]">
            30-Day Complaint Trend
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#15803D"
                  strokeWidth={2}
                  dot={{ r: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-[#1E293B]">
            Status Distribution
          </h2>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={2}
                >
                  {statusChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
            {statusChartData.map((s) => (
              <div key={s.name} className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                <span className="text-[#64748B]">{s.name}:</span>
                <span className="font-semibold text-[#1E293B]">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 + Crew Performance + Hotspots */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-[#1E293B]">
            Complaints by Category
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData}>
                <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#15803D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Crew Performance Table */}
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-[#1E293B]">
            Crew Performance
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                <tr>
                  <th className="py-2 font-semibold">Crew Member</th>
                  <th className="py-2 font-semibold">Resolved</th>
                  <th className="py-2 font-semibold">Avg Hrs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {(summary?.crew_performance || []).map((crew) => (
                  <tr key={crew.crew_id}>
                    <td className="py-2.5 font-medium text-[#1E293B]">
                      {crew.name}
                    </td>
                    <td className="py-2.5 text-[#15803D] font-semibold">
                      {crew.resolved}
                    </td>
                    <td className="py-2.5 text-[#64748B]">{crew.avg_hours}h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Hotspots */}
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#1E293B]">
              Top Hotspots
            </h2>
            <Link
              to="/admin/map"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Open Map
            </Link>
          </div>
          <ul className="space-y-2.5">
            {hotspots.slice(0, 6).map((spot, idx) => (
              <li
                key={`${spot.lat}-${spot.lng}`}
                className="flex items-center justify-between rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-[#C2410C]" />
                  <span className="font-medium text-[#1E293B]">
                    Cluster #{idx + 1} ({spot.lat.toFixed(3)}, {spot.lng.toFixed(3)})
                  </span>
                </div>
                <span className="rounded-full bg-[#FEE2E2] px-2 py-0.5 font-semibold text-[#B91C1C]">
                  {spot.count} reports
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboardPage
