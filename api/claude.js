/**
 * Vercel Serverless Function — Claude API proxy for production.
 * Deploy to Vercel: the /api/claude route is handled here automatically.
 *
 * This is identical in behavior to server.js but runs as a Vercel Edge Function.
 */
export const config = { runtime: 'edge' }

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      }
    })
  }

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  try {
    const { apiKey, systemPrompt, userPrompt, stream } = await req.json()

    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'No API key provided' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type':      'application/json',
        'x-api-key':         apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-opus-4-5-20251101',
        max_tokens: 1500,
        stream: stream || false,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }]
      })
    })

    if (!anthropicRes.ok) {
      const err = await anthropicRes.json()
      return new Response(JSON.stringify({ error: err.error?.message || 'Anthropic API error' }), {
        status: anthropicRes.status,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    if (stream && anthropicRes.body) {
      // Transform Anthropic SSE stream → our simplified format
      const encoder = new TextEncoder()
      const reader  = anthropicRes.body.getReader()

      const readable = new ReadableStream({
        async pull(controller) {
          while (true) {
            const { done, value } = await reader.read()
            if (done) { controller.close(); break }

            const text = new TextDecoder().decode(value)
            for (const line of text.split('\n')) {
              if (!line.startsWith('data: ')) continue
              try {
                const json = JSON.parse(line.slice(6))
                if (json.type === 'content_block_delta' && json.delta?.text) {
                  controller.enqueue(encoder.encode(
                    `data: ${JSON.stringify({ text: json.delta.text })}\n\n`
                  ))
                }
                if (json.type === 'message_stop') {
                  controller.enqueue(encoder.encode('data: [DONE]\n\n'))
                }
              } catch { /* skip */ }
            }
          }
        }
      })

      return new Response(readable, {
        status: 200,
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Access-Control-Allow-Origin': '*'
        }
      })
    } else {
      const data = await anthropicRes.json()
      const text = data.content?.[0]?.text || ''
      return new Response(JSON.stringify({ text }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      })
    }
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}
