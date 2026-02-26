/**
 * Lightweight local proxy server for Claude API calls.
 * Runs alongside Vite dev server to handle /api/claude requests.
 * This keeps your API key server-side and avoids browser CORS restrictions.
 *
 * Start with: node server.js  (or just run: npm run dev)
 * Runs on: http://localhost:3001
 */
const http  = require('http')
const https = require('https')

const PORT = 3001

const server = http.createServer((req, res) => {
  // CORS headers for local Vite dev server
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    return res.end()
  }

  if (req.method === 'POST' && req.url === '/api/claude') {
    let body = ''
    req.on('data', chunk => body += chunk)
    req.on('end', () => {
      try {
        const { apiKey, systemPrompt, userPrompt, stream } = JSON.parse(body)

        if (!apiKey) {
          res.writeHead(400, { 'Content-Type': 'application/json' })
          return res.end(JSON.stringify({ error: 'No API key provided' }))
        }

        const payload = JSON.stringify({
          model: 'claude-opus-4-5-20251101',
          max_tokens: 1500,
          stream: stream || false,
          system: systemPrompt,
          messages: [{ role: 'user', content: userPrompt }]
        })

        const options = {
          hostname: 'api.anthropic.com',
          path: '/v1/messages',
          method: 'POST',
          headers: {
            'Content-Type':      'application/json',
            'Content-Length':    Buffer.byteLength(payload),
            'x-api-key':         apiKey,
            'anthropic-version': '2023-06-01'
          }
        }

        if (stream) {
          res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive'
          })

          const proxyReq = https.request(options, (proxyRes) => {
            proxyRes.on('data', (chunk) => {
              const text = chunk.toString()
              // Parse Anthropic SSE and re-emit in our format
              for (const line of text.split('\n')) {
                if (line.startsWith('data: ')) {
                  try {
                    const json = JSON.parse(line.slice(6))
                    if (json.type === 'content_block_delta' && json.delta?.text) {
                      res.write(`data: ${JSON.stringify({ text: json.delta.text })}\n\n`)
                    }
                    if (json.type === 'message_stop') {
                      res.write('data: [DONE]\n\n')
                    }
                  } catch { /* skip */ }
                }
              }
            })
            proxyRes.on('end', () => res.end())
            proxyRes.on('error', (e) => {
              res.write(`data: ${JSON.stringify({ error: e.message })}\n\n`)
              res.end()
            })
          })

          proxyReq.on('error', (e) => {
            res.write(`data: ${JSON.stringify({ error: e.message })}\n\n`)
            res.end()
          })
          proxyReq.write(payload)
          proxyReq.end()

        } else {
          // Non-streaming
          const proxyReq = https.request(options, (proxyRes) => {
            let data = ''
            proxyRes.on('data', c => data += c)
            proxyRes.on('end', () => {
              try {
                const json = JSON.parse(data)
                if (json.error) {
                  res.writeHead(400, { 'Content-Type': 'application/json' })
                  res.end(JSON.stringify({ error: json.error.message || 'API error' }))
                } else {
                  const text = json.content?.[0]?.text || ''
                  res.writeHead(200, { 'Content-Type': 'application/json' })
                  res.end(JSON.stringify({ text }))
                }
              } catch (e) {
                res.writeHead(500, { 'Content-Type': 'application/json' })
                res.end(JSON.stringify({ error: 'Parse error: ' + e.message }))
              }
            })
          })
          proxyReq.on('error', (e) => {
            res.writeHead(500, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: e.message }))
          })
          proxyReq.write(payload)
          proxyReq.end()
        }
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: 'Invalid request: ' + e.message }))
      }
    })
  } else {
    res.writeHead(404)
    res.end('Not found')
  }
})

server.listen(PORT, () => {
  console.log(`\n  🧠 Claude proxy running at http://localhost:${PORT}`)
  console.log(`  → Forwarding /api/claude to api.anthropic.com\n`)
})
