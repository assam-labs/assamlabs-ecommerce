import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { HeaderClient } from './index.client'
import './index.css'

export async function Header() {
  // const header = await getCachedGlobal('header', 1)()
  const payload = await getPayload({ config: configPromise })

  const header = await payload.findGlobal({
    slug: 'header',
    depth: 1,
  })

  return <HeaderClient header={header} />
}
