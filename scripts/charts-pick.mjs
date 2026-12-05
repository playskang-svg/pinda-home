// Picks, for each post, one table column that can be drawn as a bar chart.
// Used by scripts/charts.mjs; run alone to print the choice for every post.
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
export const postDir = path.join(root, 'content/posts')

const NUM = /^\s*[약+]?\s*(-?[\d,]+(?:\.\d+)?)\s*(원|kWh|%|㎥|MJ|원\/kWh|원\/㎥|원\/MJ|배|W|Wh|시간|만 원|천 원)?\s*$/

export const parseNum = (cell) => {
  const m = NUM.exec(String(cell))
  if (!m) return null
  const n = Number(m[1].replace(/,/g, ''))
  return Number.isFinite(n) ? { n, unit: m[2] ?? '' } : null
}

export function pick(post) {
  let best = null
  post.body.forEach((block, index) => {
    if (!block.table) return
    const { head } = block.table
    if (block.table.rows.length < 3) return
    // A breakdown table often ends with its own total; a bar for the total would dwarf the parts.
    const breakdown = /항목|단계|구성|구분/.test(head[0])
    const rows = block.table.rows.filter((r) => !(breakdown && /합계|^계$|청구|요금계|총/.test(String(r[0]))))
    if (rows.length < 3 || rows.length > 10) return
    for (let col = head.length - 1; col >= 1; col--) {
      const vals = rows.map((r) => parseNum(r[col]))
      if (vals.some((v) => v === null)) continue
      if (vals.every((v) => v.n === vals[0].n)) continue
      if (vals.some((v) => v.n < 0)) continue
      const labels = rows.map((r) => String(r[0]))
      if (new Set(labels).size !== labels.length) continue
      const score = rows.length + (/청구|합계|월|요금|금액|사용량|kWh|원/.test(head[col]) ? 3 : 0)
      if (!best || score > best.score) best = { index, col, score, head, rows, vals, labels }
      break
    }
  })
  return best
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  let ok = 0
  for (const f of readdirSync(postDir).filter((f) => f.endsWith('.json'))) {
    const post = JSON.parse(readFileSync(path.join(postDir, f), 'utf8'))
    const p = pick(post)
    if (p) ok++
    console.log(f.padEnd(45), p ? `${p.head[0]} / ${p.head[p.col]} (${p.rows.length})` : '-- none')
  }
  console.log('charts', ok)
}
