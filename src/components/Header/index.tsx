import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { HeaderClient } from './index.client'
import './index.css'

export async function Header() {
  const payload = await getPayload({ config: configPromise })

  const [header, settings] = await Promise.all([
    payload.findGlobal({ slug: 'site-header', depth: 1 }),
    payload.findGlobal({ slug: 'site-settings', depth: 1 }),
  ])

  const siteSettings = {
    siteName: settings.siteName,
    tagline: settings.tagline,
    logo: settings.logo,
  }

  return <HeaderClient header={header} siteSettings={siteSettings} />
}
