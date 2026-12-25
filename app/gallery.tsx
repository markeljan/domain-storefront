'use client'

import { useRef, useState } from 'react'
import { currency, inquiry, type Listing } from '../lib/catalog'
import { Arrow, Flower, Heart } from './art'

const extension = (name: string) => name.slice(name.lastIndexOf('.'))

type Props = { items: Listing[]; mode: 'local' | 'live' | 'sample' }

export function Gallery({ items, mode }: Props) {
  const [saved, setSaved] = useState<string[]>([])
  const [shortlist, setShortlist] = useState(false)
  const [suffix, setSuffix] = useState('')
  const [query, setQuery] = useState('')
  const [note, setNote] = useState('')
  const search = useRef<HTMLInputElement>(null)
  const savedButton = useRef<HTMLButtonElement>(null)
  const [example, setExample] = useState<Listing | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const extensions = [...new Set(items.map(item => extension(item.name)))].sort()
  const matches = items.filter(item =>
    (!shortlist || saved.includes(item.name)) &&
    (!suffix || extension(item.name) === suffix) &&
    (item.name + ' ' + item.description).toLowerCase().includes(query.trim().toLowerCase())
  )

  function clear() {
    search.current?.focus()
    setShortlist(false)
    setSuffix('')
    setQuery('')
    setNote('')
  }

  function toggle(name: string) {
    if (shortlist && saved.includes(name)) savedButton.current?.focus()
    setSaved(values => values.includes(name) ? values.filter(value => value !== name) : [...values, name])
    setNote('')
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      setNote('Copied')
    } catch {
      setNote('Select the text to copy it manually.')
    }
  }

  const sample = mode === 'sample'
  return <>
    {items.length > 1 && <div className="tools">
      <label className="search">
        <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.7" fill="none" aria-hidden="true">
          <circle cx="8" cy="8" r="6"/><path d="m12.5 12.5 5 5" strokeLinecap="round"/>
        </svg>
        <input ref={search} type="search" autoComplete="off" aria-label="Search domains and descriptions" placeholder="Find a name…"
          value={query} onChange={e => setQuery(e.target.value)}/>
      </label>
      {extensions.length > 1 && <select aria-label="Domain extension" value={suffix} onChange={e => setSuffix(e.target.value)}>
        <option value="">All endings</option>
        {extensions.map(ext => <option key={ext}>{ext}</option>)}
      </select>}
      <button ref={savedButton} className="shortlist" type="button" aria-pressed={shortlist} aria-label={'Shortlist, ' + saved.length + ' saved'}
        onClick={() => { setShortlist(!shortlist); setSuffix(''); setQuery(''); setNote('') }}>
        <Heart filled={shortlist}/><span>Shortlist</span> {saved.length}
      </button>
    </div>}

    {shortlist && <div className="saved">
      <span>Saved on this page until you leave or reload.</span>
      {saved.length > 0 && <button type="button" onClick={() => copy(saved.join('\n'))}>Copy {saved.length === 1 ? 'name' : 'all ' + saved.length + ' names'}</button>}
      <span role="status">{example ? null : note}</span>
    </div>}

    <span className="sr" role="status">{matches.length} of {items.length} domains shown. {saved.length} saved.</span>
    {!matches.length && <div className="empty">
      <p>{shortlist && !saved.length ? 'Tap a heart to save a name here.' : 'No names match those filters.'}</p>
      <button className="action" type="button" onClick={clear}>Show all names</button>
    </div>}

    <div className={'grid' + (items.length === 1 ? ' solo' : '')}>
      {matches.map(item => {
        const selected = saved.includes(item.name)
        const dot = item.name.lastIndexOf('.')
        const length = item.name.length
        return <article key={item.name}>
          <div className="art">
            <Flower kind={items.indexOf(item)}/>
            {items.length > 1 && <button className="favorite" type="button" aria-pressed={selected}
              aria-label={'Save ' + item.name + ' to shortlist'} onClick={() => toggle(item.name)}>
              <Heart filled={selected}/>
            </button>}
          </div>
          <h2 data-length={length > 24 ? 'long' : length > 18 ? 'medium' : 'short'}>
            {item.name.slice(0, dot)}<wbr/><span>{extension(item.name)}</span>
          </h2>
          {item.description && <p>{item.description}</p>}
          <div className="bottom">
            <span className="price">{item.askingUSD === null ? 'Open to offers' : currency.format(item.askingUSD)}</span>
            {item.url
              ? <a href={item.url} className="action" rel="noreferrer nofollow">
                {mode === 'local' ? 'View listing' : item.askingUSD === null ? 'Ask price' : 'Make offer'}
                <span className="sr"> for {item.name}</span><Arrow/>
              </a>
              : <button type="button" aria-haspopup="dialog" className="action" onClick={() => {
                setNote(''); setExample(item); dialog.current?.showModal()
              }}>Try inquiry<span className="sr"> for {item.name}</span></button>}
          </div>
        </article>
      })}
    </div>

    {sample && <dialog ref={dialog} aria-labelledby="example" onClose={() => { setNote(''); setExample(null) }}>
      <form method="dialog">
        <h2 id="example">Sample inquiry</h2>
        <p>No message will be sent.</p>
        {example && <blockquote>{inquiry(example)}</blockquote>}
        <div role="status">{example ? note : null}</div>
        <div className="actions">
          <button className="action" type="button" onClick={() => example && copy(inquiry(example))}>Copy draft</button>
          <button className="cancel" value="close">Close</button>
        </div>
      </form>
    </dialog>}
  </>
}
