import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { HeaderClient } from './index.client'
import './index.css'

export async function Header() {
  // const header = await getCachedGlobal('header', 1)()
  const payload = await getPayload({ config: configPromise })

  const [header, settings] = await Promise.all([
    payload.findGlobal({ slug: 'header', depth: 1 }),
    payload.findGlobal({ slug: 'site-settings', depth: 1 }),
  ])

  return <HeaderClient header={header} siteSettings={settings} />
}
