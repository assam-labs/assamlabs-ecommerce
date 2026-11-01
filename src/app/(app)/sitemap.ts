import configPromise from '@payload-config'
import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'

const BASE_URL = (
    process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
).replace(/\/$/, '')

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const payload = await getPayload({ config: configPromise })

    const [pages, products, posts, navigationLinks] = await Promise.all([
        payload.find({
            collection: 'pages',
            where: {
                _status: { equals: 'published' },
            },
            limit: 0,
            pagination: false,
            depth: 0,
            select: {
                slug: true,
                updatedAt: true,
            },
        }),

        payload.find({
            collection: 'products',
            where: {
                _status: { equals: 'published' },
                deletedAt: { exists: false },
            },
            limit: 0,
            pagination: false,
            depth: 0,
            select: {
                slug: true,
                updatedAt: true,
            },
        }),

        payload.find({
            collection: 'posts',
            where: {
                _status: { equals: 'published' },
            },
            limit: 0,
            pagination: false,
            depth: 0,
            select: {
                slug: true,
                updatedAt: true,
            },
        }),

        payload.find({
            collection: 'navigation-links',
            where: {
                'seoSettings.includeInSitemap': { equals: true },
                'seoSettings.index': { equals: true },
            },
            limit: 0,
            pagination: false,
            depth: 0,
            select: {
                href: true,
                updatedAt: true,
                seoSettings: true,
            },
        }),
    ])

    const sitemapEntries: MetadataRoute.Sitemap = []
    const addedUrls = new Set<string>()

    const addEntry = (entry: MetadataRoute.Sitemap[number]) => {
        const normalizedUrl = entry.url.replace(/\/$/, '') || BASE_URL

        if (addedUrls.has(normalizedUrl)) return

        addedUrls.add(normalizedUrl)
        sitemapEntries.push(entry)
    }

    // Homepage
    addEntry({
        url: BASE_URL,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 1,
    })

    // CMS Pages
    for (const page of pages.docs) {
        if (!page.slug || page.slug === 'home') continue

        addEntry({
            url: `${BASE_URL}/${page.slug.replace(/^\/+/, '')}`,
            lastModified: page.updatedAt,
            changeFrequency: 'weekly',
            priority: 0.8,
        })
    }

    // Products
    for (const product of products.docs) {
        if (!product.slug) continue

        addEntry({
            url: `${BASE_URL}/products/${product.slug}`,
            lastModified: product.updatedAt,
            changeFrequency: 'weekly',
            priority: 0.9,
        })
    }

    // Blog posts
    for (const post of posts.docs) {
        if (!post.slug) continue

        addEntry({
            url: `${BASE_URL}/posts/${post.slug}`,
            lastModified: post.updatedAt,
            changeFrequency: 'monthly',
            priority: 0.7,
        })
    }

    // Navigation links
    for (const link of navigationLinks.docs) {
        const href = link.href?.trim()

        // Only include internal URLs.
        if (!href || !href.startsWith('/') || href.startsWith('//')) continue

        const url = new URL(href, BASE_URL)

        // Avoid adding external URLs or duplicate routes.
        if (url.origin !== new URL(BASE_URL).origin) continue

        addEntry({
            url: url.toString(),
            lastModified: link.updatedAt,
            changeFrequency: link.seoSettings?.changeFrequency ?? 'monthly',
            priority: 0.6,
        })
    }

    return sitemapEntries
}
