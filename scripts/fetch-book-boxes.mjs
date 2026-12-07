/**
 * Exports OpenStreetMap public bookcases (`amenity=public_bookcase`) into a
 * sorted JSON array of unique 8-character Plus Code grid cells.
 *
 * Usage:
 *   npm run update:book-boxes
 *   node scripts/fetch-book-boxes.mjs --bbox=37.2,-122.3,37.6,-121.8
 *   node scripts/fetch-book-boxes.mjs --input=overpass.json --output=src/data/bookBoxCells.json
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const DEFAULT_BBOX = '32.5,-124.5,42.0,-114.1'
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
]

const OLC_ALPHABET = '23456789CFGHJMPQRVWX'
const BASE = 20
const RESOLUTION_8 = 0.0025

const scriptDir = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(scriptDir, '..')
const defaultOutputPath = resolve(repoRoot, 'src/data/bookBoxCells.json')

function clampLatitude(lat) {
  return Math.max(-90, Math.min(89.999999, lat))
}

function normalizeLongitude(lng) {
  let normalized = lng
  while (normalized < -180) normalized += 360
  while (normalized >= 180) normalized -= 360
  return normalized
}

function encodeCell8(lat, lng) {
  const clampedLat = clampLatitude(lat)
  const normLng = normalizeLongitude(lng)

  const scale = Math.round(1 / RESOLUTION_8)
  let latVal = Math.floor((clampedLat + 90) * scale + 1e-9)
  let lngVal = Math.floor((normLng + 180) * scale + 1e-9)

  const maxLatVal = 180 * scale - 1
  if (latVal > maxLatVal) latVal = maxLatVal
  if (latVal < 0) latVal = 0

  const maxLngVal = 360 * scale
  lngVal = ((lngVal % maxLngVal) + maxLngVal) % maxLngVal

  const chars = new Array(8)
  for (let i = 3; i >= 0; i--) {
    const lngDigit = lngVal % BASE
    const latDigit = latVal % BASE
    chars[i * 2] = OLC_ALPHABET[latDigit]
    chars[i * 2 + 1] = OLC_ALPHABET[lngDigit]
    latVal = Math.floor(latVal / BASE)
    lngVal = Math.floor(lngVal / BASE)
  }

  return chars.join('')
}

function parseArgs(argv) {
  let bbox = process.env.BOOK_BOX_BBOX || DEFAULT_BBOX
  let input = null
  let output = defaultOutputPath

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg.startsWith('--bbox=')) {
      bbox = arg.slice('--bbox='.length)
    } else if (arg === '--bbox' && argv[i + 1]) {
      bbox = argv[++i]
    } else if (arg.startsWith('--input=')) {
      input = resolve(arg.slice('--input='.length))
    } else if (arg === '--input' && argv[i + 1]) {
      input = resolve(argv[++i])
    } else if (arg.startsWith('--output=')) {
      output = resolve(arg.slice('--output='.length))
    } else if (arg === '--output' && argv[i + 1]) {
      output = resolve(argv[++i])
    }
  }

  return { bbox, input, output }
}

function validateBbox(raw) {
  const parts = raw.split(',').map((part) => Number(part.trim()))
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) {
    throw new Error(`Invalid --bbox "${raw}". Expected south,west,north,east numbers.`)
  }
  const [south, west, north, east] = parts
  if (south < -90 || north > 90 || south >= north) {
    throw new Error(`Invalid latitude bounds in --bbox "${raw}".`)
  }
  if (west < -180 || east > 180 || west >= east) {
    throw new Error(`Invalid longitude bounds in --bbox "${raw}".`)
  }
  return `${south},${west},${north},${east}`
}

function buildOverpassQuery(bbox) {
  return [
    '[out:json][timeout:90];',
    '(',
    `  node["amenity"="public_bookcase"](${bbox});`,
    `  way["amenity"="public_bookcase"](${bbox});`,
    `  relation["amenity"="public_bookcase"](${bbox});`,
    ');',
    'out center;',
  ].join('\n')
}

async function loadOverpassJson({ bbox, input }) {
  if (input) {
    return JSON.parse(readFileSync(input, 'utf8'))
  }

  const validBbox = validateBbox(bbox)
  const query = buildOverpassQuery(validBbox)
  const errors = []

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          'User-Agent': 'GoodTogetherBookBoxSync/1.0 (+https://github.com/salamanders/community)',
        },
        body: new URLSearchParams({ data: query }).toString(),
      })

      if (!response.ok) {
        errors.push(`${endpoint}: ${response.status} ${response.statusText}`)
        continue
      }

      return await response.json()
    } catch (err) {
      errors.push(`${endpoint}: ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  throw new Error(`All Overpass endpoints failed:\n${errors.join('\n')}`)
}

async function main() {
  const options = parseArgs(process.argv.slice(2))
  const data = await loadOverpassJson(options)
  const elements = Array.isArray(data?.elements) ? data.elements : []

  const cells = new Set()
  let elementCount = 0

  for (const el of elements) {
    const lat = typeof el?.lat === 'number' ? el.lat : el?.center?.lat
    const lon = typeof el?.lon === 'number' ? el.lon : el?.center?.lon
    if (typeof lat !== 'number' || !Number.isFinite(lat)) continue
    if (typeof lon !== 'number' || !Number.isFinite(lon)) continue
    elementCount += 1
    cells.add(encodeCell8(lat, lon))
  }

  const sortedCells = Array.from(cells).sort()
  mkdirSync(dirname(options.output), { recursive: true })
  writeFileSync(options.output, `${JSON.stringify(sortedCells, null, 2)}\n`, 'utf8')

  console.log(
    `Processed ${elementCount} book boxes into ${sortedCells.length} unique 8-char cells -> ${options.output}`,
  )
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err))
  process.exit(1)
})
