import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  FileText,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { getPublicStats } from '../../api/publicApi'
import { StatSkeleton } from '../../components/Skeletons'
import StatCard from '../../components/StatCard'
import { getRoleHomePath, useAuth } from '../../context/AuthContext'

function LandingPage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    getPublicStats()
      .then((data) => {
        if (active) setStats(data)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const steps = t('landing.steps', { returnObjects: true }) || []
  const sdgs = t('landing.sdgs', { returnObjects: true }) || []
  const stepIcons = [Camera, Truck, CheckCircle2]

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F0FDF4] px-3 py-1 text-xs font-semibold text-[#15803D]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t('landing.badge', 'Public Civic-Tech Platform • Bengaluru')}
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#1E293B] sm:text-5xl">
              {t('landing.heroTitle', 'Report. Track. Resolve.')}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-[#64748B] sm:text-lg">
              {t(
                'landing.heroDesc',
                'Swachh Netra empowers citizens to report uncollected waste and illegal dumping with GPS precision, while enabling municipal crews and administrators to resolve issues transparently.'
              )}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {user ? (
                <Link
                  to={getRoleHomePath(user.role)}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-white transition duration-150 hover:bg-[#166534]"
                >
                  {t('nav.goToPortal', 'Open Portal')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-white transition duration-150 hover:bg-[#166534]"
                  >
                    {t('landing.ctaLogin', 'Sign In to Portal')}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-semibold text-[#1E293B] transition duration-150 hover:bg-[#F8FAFC]"
                  >
                    {t('landing.ctaRegister', 'Create Citizen Account')}
                  </Link>
                </>
              )}

              <Link
                to="/transparency"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-5 py-2.5 text-sm font-semibold text-[#2563EB] transition duration-150 hover:bg-[#EFF6FF]"
              >
                {t('landing.ctaTransparency', 'View Public Transparency Map')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Live Stats */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {loading ? (
          <StatSkeleton count={4} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label={t('landing.stats.total', 'Total Reports')}
              value={stats?.total ?? 0}
              icon={FileText}
              tone="slate"
            />
            <StatCard
              label={t('landing.stats.resolved', 'Issues Resolved')}
              value={stats?.resolved ?? 0}
              icon={CheckCircle2}
              tone="green"
            />
            <StatCard
              label={t('landing.stats.avgHours', 'Avg. Resolution (hrs)')}
              value={stats?.avg_resolution_hours ?? 0}
              icon={Clock}
              tone="blue"
            />
            <StatCard
              label={t('landing.stats.activeCrews', 'Active Crews')}
              value={stats?.active_crews ?? 0}
              icon={Users}
              tone="amber"
            />
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-[#1E293B]">
            {t('landing.howTitle', 'How Swachh Netra Works')}
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            {t(
              'landing.howSubtitle',
              'Three transparent steps from citizen report to verified cleanup.'
            )}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step, idx) => {
            const Icon = stepIcons[idx] || CheckCircle2
            return (
              <div
                key={idx}
                className="rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-sm"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[#F0FDF4] text-[#15803D]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-[#1E293B]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                  {step.desc}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* About & SDG Alignment */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
          <div className="max-w-3xl">
            <h2 className="text-xl font-bold text-[#1E293B]">
              {t('landing.aboutTitle', 'Built for Civic Accountability')}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
              {t(
                'landing.aboutDesc',
                'Every reported grievance is tracked with timestamps, SLA monitoring (72-hour overdue alerts), and open city-wide statistics to support Sustainable Development Goals.'
              )}
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {sdgs.map((sdg) => (
              <div
                key={sdg.code}
                className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4"
              >
                <span className="inline-block rounded bg-[#DCFCE7] px-2 py-0.5 text-xs font-bold text-[#15803D]">
                  {sdg.code}
                </span>
                <h3 className="mt-2 text-sm font-semibold text-[#1E293B]">
                  {sdg.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                  {sdg.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default LandingPage
