/**
 * Generates 90 days of realistic sample health data for demo/portfolio purposes.
 * Matches the same schema as the iOS Shortcut export.
 */
import dayjs from 'dayjs'

function rand(min, max, decimals = 0) {
  const val = Math.random() * (max - min) + min
  return decimals > 0 ? parseFloat(val.toFixed(decimals)) : Math.round(val)
}

function smooth(values, factor = 0.3) {
  return values.map((v, i) => {
    if (i === 0) return v
    return parseFloat((values[i - 1] * factor + v * (1 - factor)).toFixed(1))
  })
}

export function generateSampleData(days = 90) {
  const today = dayjs()
  const dates = Array.from({ length: days }, (_, i) =>
    today.subtract(days - 1 - i, 'day').format('YYYY-MM-DD')
  )

  // ── Steps: weekly rhythm, improving trend ──────────────────────
  const stepBase = dates.map((_, i) => {
    const dow = dayjs(dates[i]).day()           // 0=Sun
    const isWeekend = dow === 0 || dow === 6
    const trend = 1 + (i / days) * 0.15         // gradual improvement
    const base = isWeekend ? 7200 : 9800
    return Math.round((base + rand(-2500, 2500)) * trend)
  })

  // ── Active calories (correlated with steps) ─────────────────────
  const calBase = stepBase.map(s =>
    Math.round(s * 0.055 + rand(-80, 80))
  )

  // ── Exercise minutes (0-70, rest days exist) ───────────────────
  const exerciseBase = dates.map((_, i) => {
    const hasRest = Math.random() < 0.2
    if (hasRest) return rand(0, 10)
    const trend = 1 + (i / days) * 0.1
    return Math.round(rand(20, 65) * trend)
  })

  // ── Resting Heart Rate: improving (higher→lower is better) ────
  const hrBase = dates.map((_, i) => {
    const trend = 1 - (i / days) * 0.08
    return Math.round(rand(58, 72) * trend)
  })

  // ── HRV: improving ─────────────────────────────────────────────
  const hrvBase = dates.map((_, i) => {
    const trend = 1 + (i / days) * 0.12
    return parseFloat((rand(32, 58) * trend).toFixed(1))
  })

  // ── Sleep: slight improving trend, some variation ──────────────
  const sleepBase = dates.map((_, i) => {
    const trend = 1 + (i / days) * 0.05
    const duration = parseFloat((rand(5.5, 8.8) * trend).toFixed(1))
    const rem  = parseFloat((duration * rand(0.18, 0.25, 2)).toFixed(1))
    const deep = parseFloat((duration * rand(0.12, 0.20, 2)).toFixed(1))
    const core = parseFloat((duration - rem - deep - rand(0.1, 0.5, 1)).toFixed(1))
    const awake = parseFloat((rand(0.1, 0.6, 1)).toFixed(1))
    return { duration, rem, deep, core: Math.max(core, 0.5), awake }
  })

  // ── Weight: gradual loss with noise ───────────────────────────
  const weightStart = 188.4
  const weightEnd   = 184.2
  const weightValues = dates.map((_, i) => {
    const base = weightStart - (weightStart - weightEnd) * (i / days)
    return parseFloat((base + rand(-0.8, 0.8, 1)).toFixed(1))
  })
  const smoothedWeight = smooth(weightValues)

  // ── Body fat: gradual reduction ────────────────────────────────
  const bfStart = 19.5
  const bfEnd   = 17.8
  const bodyFatValues = dates.map((_, i) => {
    const base = bfStart - (bfStart - bfEnd) * (i / days)
    return parseFloat((base + rand(-0.3, 0.3, 1)).toFixed(1))
  })

  // ── Assemble into schema ───────────────────────────────────────
  return {
    exportDate: today.toISOString(),
    period: {
      start: dates[0],
      end: dates[dates.length - 1]
    },
    stepCount: dates.map((date, i) => ({ date, value: stepBase[i] })),
    activeEnergyBurned: dates.map((date, i) => ({ date, value: calBase[i], unit: 'kcal' })),
    appleExerciseTime: dates.map((date, i) => ({ date, value: exerciseBase[i], unit: 'min' })),
    heartRate: dates.map((date, i) => ({ date, value: hrBase[i], unit: 'bpm' })),
    heartRateVariabilitySDNN: dates.map((date, i) => ({ date, value: hrvBase[i], unit: 'ms' })),
    sleepAnalysis: dates.map((date, i) => ({ date, ...sleepBase[i], unit: 'hr' })),
    bodyMass: dates.map((date, i) => ({ date, value: smoothedWeight[i], unit: 'lb' })),
    bodyFatPercentage: dates.map((date, i) => ({ date, value: bodyFatValues[i], unit: '%' }))
  }
}
