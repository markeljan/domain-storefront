import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '@fontsource-variable/geist'
import './style.css'
import { title, label } from '../collection'

export const metadata: Metadata = {
  title: title + ' · ' + label,
  description: 'Browse a collection of domain names and open a listing to ask the seller about a name.',
  referrer: 'no-referrer',
  robots: { index: false, follow: false, noarchive: true },
}

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>
}
