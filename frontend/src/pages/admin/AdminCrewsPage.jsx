import { useEffect, useState } from 'react'
import { UserPlus, Users } from 'lucide-react'
import toast from 'react-hot-toast'
import { createCrew, getCrews } from '../../api/admin'
import { TableSkeleton } from '../../components/Skeletons'

function AdminCrewsPage() {
  const [crews, setCrews] = useState([])
  const [loading, setLoading] = useState(true)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [creating, setCreating] = useState(false)

  const fetchCrews = async () => {
    setLoading(true)
    try {
      const res = await getCrews()
      setCrews(res || [])
    } catch {
      // Handled by interceptor
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCrews()
  }, [])

  const handleCreateCrew = async (e) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || password.length < 6) {
      toast.error('Enter name, email, and a password (min 6 characters)')
      return
    }
    setCreating(true)
    try {
      const created = await createCrew({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      })
      setCrews((prev) => [...prev, created])
      setName('')
      setEmail('')
      setPhone('')
      setPassword('')
      toast.success(`Crew member ${created.name} added`)
    } catch {
      // Handled by interceptor
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B]">Crew Management</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Monitor sanitation crew workloads and register new field crew accounts.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Crew List */}
        <div className="lg:col-span-2">
          {loading ? (
            <TableSkeleton rows={5} />
          ) : (
            <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-sm">
              <div className="flex items-center gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
                <Users className="h-4 w-4 text-[#15803D]" />
                <h2 className="text-sm font-semibold text-[#1E293B]">
                  Registered Field Crews ({crews.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E2E8F0] text-xs font-semibold uppercase text-[#64748B]">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Contact</th>
                      <th className="px-4 py-3">Active Tasks</th>
                      <th className="px-4 py-3">Resolved</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {crews.map((crew) => (
                      <tr key={crew.id}>
                        <td className="px-4 py-3 font-medium text-[#1E293B]">
                          {crew.name}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#64748B]">
                          <p>{crew.email}</p>
                          {crew.phone && <p>{crew.phone}</p>}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-[#FFEDD5] px-2.5 py-0.5 text-xs font-semibold text-[#C2410C]">
                            {crew.active_tasks}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-semibold text-[#15803D]">
                            {crew.resolved_count}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Add Crew Form */}
        <form
          onSubmit={handleCreateCrew}
          className="h-fit rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-sm"
        >
          <div className="mb-4 flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
            <UserPlus className="h-5 w-5 text-[#15803D]" />
            <h2 className="text-base font-semibold text-[#1E293B]">
              Add Crew Member
            </h2>
          </div>

          <div className="space-y-3.5">
            <div>
              <label
                htmlFor="crew-name"
                className="block text-xs font-medium text-[#1E293B]"
              >
                Full Name
              </label>
              <input
                id="crew-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Vijay Kumar"
                className="mt-1 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
              />
            </div>

            <div>
              <label
                htmlFor="crew-email"
                className="block text-xs font-medium text-[#1E293B]"
              >
                Email Address
              </label>
              <input
                id="crew-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vijay.crew@demo.com"
                className="mt-1 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
              />
            </div>

            <div>
              <label
                htmlFor="crew-phone"
                className="block text-xs font-medium text-[#1E293B]"
              >
                Phone Number
              </label>
              <input
                id="crew-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 99000 00000"
                className="mt-1 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
              />
            </div>

            <div>
              <label
                htmlFor="crew-password"
                className="block text-xs font-medium text-[#1E293B]"
              >
                Initial Password
              </label>
              <input
                id="crew-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="mt-1 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full rounded-md bg-[#15803D] px-4 py-2 text-sm font-semibold text-white transition duration-150 hover:bg-[#166534] disabled:opacity-60"
            >
              {creating ? 'Creating...' : 'Create Crew Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AdminCrewsPage
