/**
 * Claude AI integration using the /api/claude proxy endpoint.
 *
 * In development:  Vite proxies /api → the local Node.js server (server.js)
 *                  which forwards to api.anthropic.com with your API key.
 * In production:   Deploy to Vercel — api/claude.js handles it as a serverless function.
 *
 * This keeps your API key server-side and avoids CORS entirely.
 */

/** Build a rich, structured health prompt for Claude */
function buildHealthPrompt(summary, userQuestion) {
  const {
    steps, sleep, heartRate, hrv, weight, bodyFat,
    activeCalories, exerciseMinutes
  } = summary

  const dataLines = [
    `• Steps (30-day avg): ${steps.avg.toLocaleString()}/day, trend: ${steps.trend}, today: ${steps.today.toLocaleString()}`,
    `• Sleep: avg ${sleep.avgHours} hrs/night, trend: ${sleep.trend}, last night: ${sleep.lastNight} hrs, avg REM: ${sleep.avgRem} hrs, avg Deep: ${sleep.avgDeep} hrs`,
    `• Resting Heart Rate: avg ${heartRate.restingAvg} bpm, trend: ${heartRate.trend}`,
    `• HRV (SDNN): avg ${hrv.avg} ms, trend: ${hrv.trend}, latest: ${hrv.latest} ms`,
    `• Weight: ${weight.current} lbs, 30-day change: ${weight.change30Days > 0 ? '+' : ''}${weight.change30Days} lbs`,
    `• Body Fat: ${bodyFat.current}%`,
    `• Active Calories: avg ${activeCalories.avg} kcal/day, today: ${activeCalories.today} kcal`,
    `• Exercise Time: avg ${exerciseMinutes.avg} min/day, today: ${exerciseMinutes.today} min`,
  ].join('\n')

  const systemPrompt = `You are a knowledgeable, supportive personal health coach analyzing real Apple Health biometric data. Speak like a smart, encouraging friend with deep expertise in health and fitness science. Be specific with numbers. Use markdown with **bold** for key insights.`

  const userPrompt = `Here is my Apple Health data (${summary.period}):\n${dataLines}\n\n${
    userQuestion
      ? userQuestion
      : `Please provide a health analysis with:\n1. **What's going well** — celebrate wins with specific numbers\n2. **Key patterns** — connect the dots between metrics (e.g. HRV ↔ sleep)\n3. **Top 3 actionable recommendations** — specific, science-backed\n4. **One focus this week** — the single most impactful change\n\nBe conversational, specific, and encouraging.`
  }`

  return { systemPrompt, userPrompt }
}

/**
 * Call Claude via the /api/claude proxy.
 * @param {string} apiKey - User's Anthropic API key (sent to proxy, which uses it server-side)
 * @param {object} summary - healthStore.summaryForAI
 * @param {string|null} question - Optional specific question
 * @param {function|null} onChunk - Streaming callback (chunk: string) => void
 * @returns {Promise<string>} Full response text
 */
export async function analyzeHealth(apiKey, summary, question = null, onChunk = null) {
  if (!apiKey) throw new Error('No API key set. Add your Claude API key in Settings.')

  const { systemPrompt, userPrompt } = buildHealthPrompt(summary, question)

  const response = await fetch('/api/claude', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      apiKey,
      systemPrompt,
      userPrompt,
      stream: !!onChunk
    })
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: response.statusText }))
    throw new Error(err.error || `API error ${response.status}`)
  }

  if (onChunk && response.body) {
    // Server-Sent Events / streaming
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let fullText = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const text = decoder.decode(value, { stream: true })
      // Parse SSE lines: "data: {text}"
      for (const line of text.split('\n')) {
        if (line.startsWith('data: ')) {
          const chunk = line.slice(6)
          if (chunk === '[DONE]') continue
          try {
            const parsed = JSON.parse(chunk)
            if (parsed.text) {
              fullText += parsed.text
              onChunk(parsed.text)
            }
          } catch {
            // ignore non-JSON lines
          }
        }
      }
    }
    return fullText
  } else {
    const data = await response.json()
    return data.text || ''
  }
}

/** Pre-built insight prompts for quick analysis */
export const quickPrompts = [
  { label: 'Full Analysis',    icon: 'mdi-chart-box',     prompt: null },
  { label: 'Sleep Deep Dive',  icon: 'mdi-sleep',         prompt: 'Deep dive into my sleep patterns. What\'s affecting my sleep quality, and what specific changes would have the biggest impact?' },
  { label: 'Heart Health',     icon: 'mdi-heart-pulse',   prompt: 'Analyze my cardiovascular health. What do my heart rate and HRV numbers tell me about fitness and recovery?' },
  { label: 'Weight Trend',     icon: 'mdi-scale',         prompt: 'Analyze my weight and body composition trends. Am I on track, and what should I adjust?' },
  { label: 'This Week',        icon: 'mdi-calendar-week', prompt: 'How did I do this week vs my recent averages? What should I focus on next week?' },
  { label: 'Recovery Score',   icon: 'mdi-refresh',       prompt: 'Based on my HRV, resting heart rate, and sleep, how well am I recovering? Should I train hard or rest today?' },
]
