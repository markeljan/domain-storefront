import { connection } from 'next/server'
import { collection, label, title } from '../collection'
import { readCatalog } from '../lib/catalog'
import { Arrow, Flower, Meadow } from './art'
import { Gallery } from './gallery'

const info = {
  live: 'Ask the seller for a price or make an offer. Prices shown are in US dollars.',
  local: 'Find a name and visit its listing to reach the seller. Prices are in US dollars.',
  sample: 'Try shortlisting names or drafting a question. These are fictional examples, shown in US dollars.',
  invalid: 'This collection is being set up. Please check back later.',
  empty: 'There are no names to show right now.',
  unavailable: 'We couldn’t load these names. Please try again shortly.',
}

export default async function Home() {
  await connection()
  const catalog = await readCatalog(process.env.PORTFOLIO_URL, collection)
  return <>
    <a className="skip" href="#names">Skip to domains</a>
    <header>
      <div className="brand"><Flower/>{label}</div>
      {'items' in catalog && <span className="count">{catalog.mode === 'sample' ? 'Sample · ' : ''}
        {catalog.items.length} {catalog.items.length === 1 ? 'domain' : 'domains'}</span>}
    </header>
    <main>
      <div className="hero">
        <div>
          <h1>{title}<span aria-hidden="true">.</span></h1>
          <p>{info[catalog.mode]}</p>
        </div>
        <Meadow/>
      </div>
      <section id="names" aria-label="Domains" tabIndex={-1}>
        {'items' in catalog
          ? <Gallery items={catalog.items} mode={catalog.mode}/>
          : <div className="empty"><a className="action" href="/">Reload collection</a></div>}
      </section>
    </main>
    <footer>
      <span>{catalog.mode === 'live'
        ? 'Questions and offers go through domains.fun. No payment is taken here.'
        : catalog.mode === 'sample' ? 'Sample collection · No messages will be sent.' : 'Review terms with the seller before making an offer.'}</span>
      <nav aria-label="For sellers">
        <a href="https://domains.fun/domain-for-sale-page?ref=storefront" rel="noreferrer">List your domain <Arrow/></a>
        <a href="https://github.com/markeljan/domain-storefront" rel="noreferrer">Use this template <Arrow/></a>
      </nav>
    </footer>
  </>
}
