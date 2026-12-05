// Writes og/charts.json: one bar chart per post, drawn from a table already in the post.
// The numbers are copied from the table as written; nothing is recalculated here.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { parseNum, pick, postDir } from './charts-pick.mjs'

// Column and heading chosen by hand for each post. A post not listed here gets no chart.
const CHARTS = {
  'aircon-electricity-cost': [2, '에어컨 하루 4시간, 여름 요금이 늘어나는 금액 (평소 200kWh 가구)'],
  'appliance-monthly-electricity-table': [3, '가전별 한 달 전력량 (한전 체험관 예시 값)'],
  'city-gas-rate-by-region': [5, '지역별 도시가스 요금, 한 달 4,000MJ 쓸 때'],
  'district-heating-bill': [1, '지역난방 요금 구분별 Mcal당 단가'],
  'dryer-washer-electricity-cost': [4, '평소 350kWh 집에서 늘어나는 한 달 전기요금'],
  'electric-heater-cost': [3, '히터를 하루 6시간(월 180kWh) 쓸 때 늘어나는 요금, 평소 사용량별'],
  'electricity-bill-explained': [2, '350kWh 쓴 달 전기요금의 항목별 금액 (원)'],
  'electricity-bill-spike-causes': [3, '연료비조정단가별 500kWh 청구요금'],
  'electricity-cost-by-usage': [1, '고압 가정용 사용량별 요금 (기타 계절)'],
  'electricity-late-fee-disconnection': [2, '연체일수별 전기요금 연체료'],
  'electricity-low-vs-high-voltage': [2, '고압 가정용 요금의 항목별 금액 (원)'],
  'electricity-welfare-discount': [4, '복지할인 대상 예시별 실제로 줄어드는 금액'],
  'energy-cashback-guide': [2, '절감률별 에너지캐시백 단가 (2026년 7~12월 검침분)'],
  'energy-support-calendar-dec-2026': [6, '12월이 지나면 줄어드는 캐시백, 사용량별 (직전 평균 400kWh 가구)'],
  'energy-voucher-2026': [1, '세대원 수별 에너지바우처 총액'],
  'fuel-climate-charges': [2, '연료비조정단가별 350kWh 청구요금'],
  'gas-range-vs-induction-cost': [3, '인덕션(B, +46kWh)으로 바꿀 때 늘어나는 전기요금, 평소 사용량별'],
  'kitchen-appliance-electricity': [3, '주방 가전별 한 달 전력량'],
  'large-family-discount': [2, '월 사용량별 대가족 할인액 (전기요금계 전체의 30%로 볼 때)'],
  'moving-utility-checklist': [1, '지역별 도시가스 요금, 한 달 3,000MJ 쓸 때'],
  'progressive-tier-boundary': [5, '누진 경계 앞뒤 사용량별 청구요금 (원)'],
  'refrigerator-ambient-temperature-cost': [3, '주위 온도 16℃→32℃에서 늘어나는 요금, 제품별 (350kWh 집)'],
  'seoul-water-bill-explained': [4, '서울 수도요금 월 사용량별 합계 (15mm 계량기)'],
  'standby-power-check': [4, '대기전력 합계별 한 달 요금 (평소 350kWh 집)'],
  'summer-tier-winter-superuser': [3, '사용량별 겨울(12~2월) 전기요금 (저압)'],
  'water-rates-by-city': [2, '도시별 수도요금, 한 달 30㎥ 쓸 때'],
  'winter-gas-bill-spike-causes': [1, '월 사용열량별 도시가스 청구액 (서울, 부가세 포함)'],
}

const out = []
for (const f of readdirSync(postDir).filter((f) => f.endsWith('.json'))) {
  const post = JSON.parse(readFileSync(path.join(postDir, f), 'utf8'))
  const chosen = CHARTS[post.slug]
  if (!chosen) continue
  const [col, heading] = chosen
  const p = pick(post)
  if (!p) throw new Error(`no table for ${post.slug}`)
  const vals = p.rows.map((r) => parseNum(r[col]))
  if (vals.some((v) => v === null)) throw new Error(`column ${col} is not numeric in ${post.slug}`)
  out.push({
    slug: post.slug,
    file: `chart-${post.slug}`,
    tableIndex: p.index,
    title: post.title,
    heading,
    labels: p.labels,
    values: vals.map((v) => v.n),
    texts: p.rows.map((r) => String(r[col]).trim()),
    source: post.sources?.[0]?.label ?? '',
    alt: `${heading} 막대그래프: ` + p.labels.map((l, i) => `${l} ${String(p.rows[i][col]).trim()}`).join(', '),
    caption: `▲ ${heading}. 위 표의 '${p.head[col]}' 값을 막대로 옮긴 그림입니다.`,
  })
}
const missing = Object.keys(CHARTS).filter((s) => !out.some((c) => c.slug === s))
if (missing.length) throw new Error(`unknown slugs: ${missing}`)
mkdirSync('og', { recursive: true })
writeFileSync('og/charts.json', JSON.stringify(out, null, 1))
console.log('charts', out.length)
