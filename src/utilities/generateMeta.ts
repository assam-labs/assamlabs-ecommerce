
import type { Metadata } from 'next'
import type { Page, Product } from '../payload-types'
import { mergeOpenGraph } from './mergeOpenGraph'

const SITE_NAME = process.env.SITE_NAME || 'Assam Labs'
const COMPANY_NAME = process.env.COMPANY_NAME || SITE_NAME
const TWITTER_CREATOR = process.env.TWITTER_CREATOR
const TWITTER_SITE = process.env.TWITTER_SITE

const DEFAULT_TITLE = SITE_NAME
const DEFAULT_DESCRIPTION =
  `${COMPANY_NAME} builds software and digital products.`

const getAbsoluteUrl = (path: string) => {
  const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL

  if (!baseUrl) {
    throw new Error('NEXT_PUBLIC_SERVER_URL is not configured')
  }

  return new URL(path, baseUrl).toString()
}

type GenerateMetaArgs = {
  doc: Page | Product | null
  pathname?: string
}

export const generateMeta = async ({
  doc,
  pathname = '/',
}: GenerateMetaArgs): Promise<Metadata> => {
  const title = doc?.meta?.title || doc?.title || DEFAULT_TITLE
  const description =
    doc?.meta?.description || DEFAULT_DESCRIPTION

  const canonicalUrl = getAbsoluteUrl(pathname)

  const image =
    typeof doc?.meta?.image === 'object' &&
      doc.meta.image !== null &&
      'url' in doc.meta.image &&
      doc.meta.image.url
      ? getAbsoluteUrl(doc.meta.image.url)
      : undefined

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SERVER_URL!),

    title,
    description,

    alternates: {
      canonical: canonicalUrl,
    },

    openGraph: mergeOpenGraph({
      title,
      description,
      siteName: SITE_NAME,
      url: canonicalUrl,
      images: image
        ? [
          {
            url: image,
          },
        ]
        : undefined,
    }),

    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title,
      description,
      creator: TWITTER_CREATOR || undefined,
      site: TWITTER_SITE || undefined,
      images: image ? [image] : undefined,
    },
  }
}
