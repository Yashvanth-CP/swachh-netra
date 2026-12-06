import { useState } from 'react'
import { useTranslation } from 'react-i18next'

function BeforeAfter({ beforeUrl, afterUrl }) {
  const { t } = useTranslation()
  const [mode, setMode] = useState('side')
  const [sliderPos, setSliderPos] = useState(50)

  if (!afterUrl) return null

  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-[#1E293B]">
          {t('citizen.beforeAfterTitle', 'Before & After Cleanup')}
        </h3>
        <div className="inline-flex rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => setMode('side')}
            className={`rounded px-2.5 py-1 transition duration-150 ${
              mode === 'side'
                ? 'bg-white text-[#15803D] shadow-xs'
                : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            {t('citizen.sideBySide', 'Side by Side')}
          </button>
          <button
            type="button"
            onClick={() => setMode('slider')}
            className={`rounded px-2.5 py-1 transition duration-150 ${
              mode === 'slider'
                ? 'bg-white text-[#15803D] shadow-xs'
                : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            {t('citizen.sliderView', 'Comparison Slider')}
          </button>
        </div>
      </div>

      {mode === 'side' ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[#B91C1C]">
              Before
            </p>
            <img
              src={beforeUrl}
              alt="Before cleanup"
              className="h-56 w-full rounded-md border border-[#E2E8F0] object-cover"
            />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[#15803D]">
              After
            </p>
            <img
              src={afterUrl}
              alt="After cleanup"
              className="h-56 w-full rounded-md border border-[#E2E8F0] object-cover"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="relative h-64 w-full overflow-hidden rounded-md border border-[#E2E8F0] bg-[#F1F5F9] sm:h-72">
            <img
              src={afterUrl}
              alt="After cleanup"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="absolute inset-y-0 left-0 overflow-hidden"
              style={{ width: `${sliderPos}%` }}
            >
              <img
                src={beforeUrl}
                alt="Before cleanup"
                className="h-full w-full max-w-none object-cover"
                style={{ width: '100%', minWidth: '100%' }}
              />
            </div>
            <div
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
              style={{ left: `${sliderPos}%` }}
            />
            <span className="absolute left-3 top-3 rounded bg-white/90 px-2 py-0.5 text-xs font-semibold text-[#B91C1C]">
              Before
            </span>
            <span className="absolute right-3 top-3 rounded bg-white/90 px-2 py-0.5 text-xs font-semibold text-[#15803D]">
              After
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={100}
            value={sliderPos}
            onChange={(e) => setSliderPos(Number(e.target.value))}
            aria-label="Compare before and after images"
            className="w-full accent-[#15803D]"
          />
        </div>
      )}
    </div>
  )
}

export default BeforeAfter
