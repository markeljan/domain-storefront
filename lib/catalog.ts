export type Listing = {
  name: string
  description: string
  askingUSD: number | null
  url: string | null
}

export type Catalog =
  | { mode: 'live' | 'local' | 'sample'; items: Listing[] }
  | { mode: 'unavailable' | 'empty' | 'invalid' }

const fields = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value)

export function portfolioFeed(input: string): string | null {
  const match = /^https:\/\/domains\.fun\/p\/([A-Za-z0-9_-]{24})\/?$/.exec(input.trim())
  // Construct the request from a fixed origin and one portfolio identifier.
  return match ? 'https://domains.fun/p/' + match[1] + '/listings.json' : null
}

function listing(row: unknown, mode: 'live' | 'sample' | 'local'): Listing | null {
  if (!fields(row)) return null
  const { name, description, askingUSD } = row
  if (typeof name !== 'string' || name.length > 253 || !name.includes('.')) return null
  if (!name.split('.').every(part => /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(part))) return null
  if (typeof description !== 'string' || description.length > 240) return null
  if (askingUSD !== null && (typeof askingUSD !== 'number' || !Number.isSafeInteger(askingUSD)
    || askingUSD < 1 || askingUSD > 100_000_000)) return null
  let url: string | null = null
  if (mode === 'live') {
    url = 'https://domains.fun/d/' + name + '?via=storefront' + (askingUSD === null ? '&intent=price' : '')
  } else if (mode === 'local') {
    if (typeof row.url !== 'string' || !URL.canParse(row.url) || name.endsWith('.example')) return null
    const link = new URL(row.url)
    if (link.protocol !== 'https:' || link.username || link.password) return null
    url = link.href
  }
  return { name, description, askingUSD, url }
}

function build(data: unknown, live: boolean): Catalog {
  const problem = { mode: live ? 'unavailable' : 'invalid' } as const
  if (!Array.isArray(data) || data.length > 50) return problem
  if (!data.length) return { mode: 'empty' }
  const sample = data.every(row => fields(row) && typeof row.name === 'string'
    && row.name.endsWith('.example') && row.url === null)
  const mode = live ? 'live' : sample ? 'sample' : 'local'
  const seen = new Set<string>()
  const items: Listing[] = []
  for (const entry of data) {
    const item = listing(entry, mode)
    if (!item || seen.has(item.name)) return problem
    seen.add(item.name)
    items.push(item)
  }
  return { mode, items }
}

// Only the server fetches the public list. No cookies, browser headers or user
// input are forwarded. Never replace a failed live feed with old or sample names.
export async function readCatalog(
  input: string | undefined,
  local: unknown,
  request: typeof fetch = fetch,
): Promise<Catalog> {
  if (!input?.trim()) return build(local, false)
  const feed = portfolioFeed(input)
  if (!feed) return { mode: 'invalid' }
  try {
    const response = await request(feed, {
      cache: 'no-store',
      redirect: 'error',
      credentials: 'omit',
      signal: AbortSignal.timeout(5000),
      headers: { Accept: 'application/json' },
    })
    if (response.status === 404) return { mode: 'empty' }
    if (!response.ok) return { mode: 'unavailable' }
    const data: unknown = await response.json()
    if (!fields(data) || data.version !== 1) return { mode: 'unavailable' }
    return build(data.items, true)
  } catch {
    return { mode: 'unavailable' }
  }
}

export const currency = new Intl.NumberFormat('en-US', {
  currency: 'USD', style: 'currency', maximumFractionDigits: 0,
})

export function inquiry(item: Listing) {
  return 'Hi, I’m interested in ' + item.name + '. ' + (item.askingUSD === null
    ? 'Is it still available? If so, what price do you have in mind in USD?'
    : 'I saw your asking price of ' + currency.format(item.askingUSD) + ' USD. Is the domain still available?')
}
