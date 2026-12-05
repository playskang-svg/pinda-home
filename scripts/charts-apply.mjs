// Puts each chart from og/charts.json right after its table and drops the stock photo it replaces.
import { readFileSync, writeFileSync } from 'node:fs'
const specs = JSON.parse(readFileSync('og/charts.json', 'utf8'))
for (const c of specs) {
  const file = `content/posts/${c.slug}.json`
  const raw = readFileSync(file, 'utf8')
  const post = JSON.parse(raw)
  if (post.body.some((b) => b.img === c.file)) continue
  const table = post.body[c.tableIndex]
  post.body = post.body.filter((b) => !('img' in b))
  const at = post.body.indexOf(table)
  post.body.splice(at + 1, 0, { img: c.file, caption: c.caption, alt: c.alt })
  writeFileSync(file, JSON.stringify(post, null, 2) + (raw.endsWith('\n') ? '\n' : ''))
}
console.log('posts', specs.length)
