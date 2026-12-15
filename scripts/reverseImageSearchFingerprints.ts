import { Buffer } from 'node:buffer'
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { extname, isAbsolute, relative, resolve } from 'node:path'
import type { IncomingMessage } from 'node:http'
import type { Plugin } from 'vite'
import { parseCatalogFingerprint } from '../src/Pages/Sandbox/ReverseImageSearch/fingerprint.ts'

/*
  Serves the saved image fingerprints of the reverse image search as the module
  'virtual:reverse-image-search-fingerprints'.

  fingerprints.json stores, per image, a fingerprint and a hash of the file it
  was made from. Only fingerprints whose file is unchanged are served; the
  browser computes the others itself. During `npm run dev` the browser sends
  those back to /api/reverse-image-search/fingerprints and they are saved in
  fingerprints.json, so the next build ships them. Nobody edits that file by hand.
*/

type StoredFingerprint = { file: string; fingerprint: string }

const MODULE_ID = 'virtual:reverse-image-search-fingerprints'
const RESOLVED_MODULE_ID = `\0${MODULE_ID}`
const API_PATH = '/api/reverse-image-search/fingerprints'
const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp'])
const MAX_BODY_BYTES = 4 * 1024 * 1024

const sandboxDirectory = resolve(process.cwd(), 'src', 'Pages', 'Sandbox')
const indexFile = resolve(sandboxDirectory, 'ReverseImageSearch', 'fingerprints.json')

let writeQueue = Promise.resolve()

export default function reverseImageSearchFingerprints(): Plugin {
  return {
    name: 'reverse-image-search-fingerprints',

    resolveId(id) {
      return id === MODULE_ID ? RESOLVED_MODULE_ID : undefined
    },

    async load(id) {
      if (id !== RESOLVED_MODULE_ID) return undefined
      const stored = await readIndex()
      const valid: Record<string, string> = {}
      await Promise.all(
        Object.entries(stored).map(async ([imagePath, entry]) => {
          if (!parseCatalogFingerprint(entry.fingerprint)) return
          if ((await hashImage(imagePath)) === entry.file) valid[imagePath] = entry.fingerprint
        }),
      )
      return `export default ${JSON.stringify(valid)}`
    },

    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        if (request.url?.split('?')[0] !== API_PATH) {
          next()
          return
        }

        try {
          if (request.method !== 'POST') throw new HttpError(405, 'Use POST.')
          assertLocalRequest(request)
          const body = JSON.parse(await readBody(request)) as unknown
          if (!body || typeof body !== 'object' || Array.isArray(body)) {
            throw new HttpError(400, 'Send an object of image path -> fingerprint.')
          }

          const saved = await queueWrite(() => saveFingerprints(body as Record<string, unknown>))

          // Serve the new file on the next page load, without reloading open pages now.
          const module = server.moduleGraph.getModuleById(RESOLVED_MODULE_ID)
          if (module) server.moduleGraph.invalidateModule(module)

          response.statusCode = 200
          response.setHeader('Content-Type', 'application/json')
          response.end(JSON.stringify({ saved }))
        } catch (error) {
          response.statusCode = error instanceof HttpError ? error.status : 500
          response.setHeader('Content-Type', 'application/json')
          response.end(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error.' }))
        }
      })
    },
  }
}

async function saveFingerprints(received: Record<string, unknown>): Promise<number> {
  const stored = await readIndex()
  let saved = 0

  for (const [imagePath, fingerprint] of Object.entries(received)) {
    if (!parseCatalogFingerprint(fingerprint) || typeof fingerprint !== 'string') continue
    const file = await hashImage(imagePath)
    if (!file) continue
    stored[imagePath] = { file, fingerprint }
    saved += 1
  }

  // Drop entries for deleted images and fingerprints of an older algorithm.
  for (const [imagePath, entry] of Object.entries(stored)) {
    if (!parseCatalogFingerprint(entry.fingerprint) || !(await hashImage(imagePath))) {
      delete stored[imagePath]
    }
  }

  // One line per image, sorted, so a git diff shows exactly which images changed.
  const lines = Object.keys(stored)
    .sort()
    .map((imagePath) => `  ${JSON.stringify(imagePath)}: ${JSON.stringify(stored[imagePath])}`)
  await writeFile(indexFile, `{\n${lines.join(',\n')}\n}\n`, 'utf8')
  return saved
}

async function readIndex(): Promise<Record<string, StoredFingerprint>> {
  let text: string
  try {
    text = await readFile(indexFile, 'utf8')
  } catch {
    return {}
  }
  const parsed = JSON.parse(text) as Record<string, Partial<StoredFingerprint>>
  const index: Record<string, StoredFingerprint> = {}
  for (const [imagePath, entry] of Object.entries(parsed)) {
    if (typeof entry?.file === 'string' && typeof entry.fingerprint === 'string') {
      index[imagePath] = { file: entry.file, fingerprint: entry.fingerprint }
    }
  }
  return index
}

/**
 * Short hash of an image inside src/Pages/Sandbox, or undefined when the path
 * is not an image file there.
 */
async function hashImage(imagePath: string): Promise<string | undefined> {
  const absolute = resolve(sandboxDirectory, imagePath)
  const inside = relative(sandboxDirectory, absolute)
  if (inside.startsWith('..') || isAbsolute(inside) || !IMAGE_EXTENSIONS.has(extname(absolute).toLowerCase())) {
    return undefined
  }
  try {
    return createHash('sha1').update(await readFile(absolute)).digest('hex').slice(0, 16)
  } catch {
    return undefined
  }
}

function queueWrite<T>(task: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(task)
  writeQueue = result.then(
    () => undefined,
    () => undefined,
  )
  return result
}

class HttpError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function assertLocalRequest(request: IncomingMessage) {
  const remoteAddress = request.socket.remoteAddress
  if (!remoteAddress || !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(remoteAddress)) {
    throw new HttpError(403, 'Fingerprints can only be saved from this computer.')
  }
  const origin = request.headers.origin
  if (origin && new URL(origin).host !== request.headers.host) {
    throw new HttpError(403, 'Fingerprints must come from the dev server page.')
  }
}

async function readBody(request: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of request) {
    const buffer = chunk as Buffer
    size += buffer.length
    if (size > MAX_BODY_BYTES) throw new HttpError(413, 'Request is too large.')
    chunks.push(buffer)
  }
  return Buffer.concat(chunks).toString('utf8')
}
