
import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { link } from '@/fields/link'

export const Header: GlobalConfig = {
  slug: 'header',
  access: {
    read: () => true,
    update: adminOnly,
  },
  fields: [
    {
      type: 'checkbox',
      name: 'showSiteName',
      label: 'Show Site Name',
      defaultValue: true,
    },
    {
      type: 'checkbox',
      name: 'showTagline',
      label: 'Show Site Tagline',
      defaultValue: true,
    },
    {
      name: 'navItems',
      type: 'array',
      fields: [
        link({
          appearances: false,
        }),
      ],
      maxRows: 6,
    },
  ],
}
