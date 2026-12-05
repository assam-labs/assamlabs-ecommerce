import { CallToAction } from '@/blocks/CallToAction/config'
import { Content } from '@/blocks/Content/config'
import { MediaBlock } from '@/blocks/MediaBlock/config'
import { generatePreviewPath } from '@/utilities/generatePreviewPath'
import { CollectionOverride } from '@payloadcms/plugin-ecommerce/types'
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import {
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  lexicalEditor,
  UploadFeature,
} from '@payloadcms/richtext-lexical'
import { DefaultDocumentIDType, slugField, Where } from 'payload'

export const ProductsCollection: CollectionOverride = ({ defaultCollection }) => ({
  ...defaultCollection,

  admin: {
    ...defaultCollection?.admin,
    defaultColumns: ['title', 'enableVariants', '_status', 'variants.variants'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'products',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'products',
        req,
      }),
    useAsTitle: 'title',
  },
  defaultPopulate: {
    ...defaultCollection?.defaultPopulate,
    title: true,
    slug: true,
    variantOptions: true,
    variants: true,
    enableVariants: true,
    gallery: true,
    priceInUSD: true,
    inventory: true,
    meta: true,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [
            {
              name: 'description',
              type: 'richText',
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                    FixedToolbarFeature(),
                    InlineToolbarFeature(),
                    HorizontalRuleFeature(),
                    UploadFeature({
                      collections: {
                        media: {
                          fields: [],
                        },
                      },
                    }),
                  ]
                },
              }),
              label: false,
              required: false,
            },
            {
              name: 'gallery',
              type: 'array',
              minRows: 1,
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  required: true,
                },
                {
                  name: 'variantOption',
                  type: 'relationship',
                  relationTo: 'variantOptions',
                  admin: {
                    condition: (data) => {
                      return data?.enableVariants === true && data?.variantTypes?.length > 0
                    },
                  },
                  filterOptions: ({ data }) => {
                    if (data?.enableVariants && data?.variantTypes?.length) {
                      const variantTypeIDs = data.variantTypes.map((item: any) => {
                        if (typeof item === 'object' && item?.id) {
                          return item.id
                        }
                        return item
                      }) as DefaultDocumentIDType[]

                      if (variantTypeIDs.length === 0)
                        return {
                          variantType: {
                            in: [],
                          },
                        }

                      const query: Where = {
                        variantType: {
                          in: variantTypeIDs,
                        },
                      }

                      return query
                    }

                    return {
                      variantType: {
                        in: [],
                      },
                    }
                  },
                },
              ],
            },
            {
              name: 'layout',
              type: 'blocks',
              blocks: [CallToAction, Content, MediaBlock],
            },
          ],
          label: 'Content',
        },
        {
          fields: [
            ...defaultCollection.fields,
            {
              name: 'liveInventory',
              type: 'ui',
              label: 'Current Available Stock',
              admin: {
                components: {
                  Field: '@/components/admin/LiveInventoryField#LiveInventoryField',
                },
              },
            },

            {
              name: 'weight',
              type: 'number',
              min: 0,
              label: 'Weight (g)',
              admin: {
                description: 'Shipping weight in grams. Used when variants are disabled.',
                condition: (data) => data?.enableVariants !== true,
              },
            },
            {
              name: 'length',
              type: 'number',
              min: 0,
              label: 'Length (cm)',
              admin: {
                description: 'Packaged length in centimetres.',
                condition: (data) => data?.enableVariants !== true,
              },
            },
            {
              name: 'width',
              type: 'number',
              min: 0,
              label: 'Width (cm)',
              admin: {
                description: 'Packaged width in centimetres.',
                condition: (data) => data?.enableVariants !== true,
              },
            },
            {
              name: 'height',
              type: 'number',
              min: 0,
              label: 'Height (cm)',
              admin: {
                description: 'Packaged height in centimetres.',
                condition: (data) => data?.enableVariants !== true,
              },
            },

            {
              name: 'subtitle',
              type: 'text',
              label: 'Product Subtitle / Tagline',
            },
            {
              name: 'discountPercentage',
              type: 'number',
              defaultValue: 20,
              min: 0,
              max: 100,
              label: 'Discount Percentage',
            },
            {
              name: 'offers',
              type: 'array',
              label: 'Promotional Offers',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  required: true,
                  label: 'Offer Title (e.g., Get 15% off)',
                },
                {
                  name: 'promoCode',
                  type: 'text',
                  label: 'Promo Code (Optional)',
                },
              ],
            },
            {
              name: 'trustSignals',
              type: 'array',
              label: 'Trust Banners',
              fields: [
                {
                  name: 'label',
                  type: 'text',
                  required: true,
                  label: 'Banner Text (e.g., 30-Day Guarantee)',
                },
                {
                  name: 'type',
                  type: 'select',
                  defaultValue: 'shield',
                  options: [
                    // Protection & Security
                    { label: 'Shield (Product Guarantee / Buyer Protection)', value: 'shield' },
                    { label: 'Shield Check (Verified & Trusted Purchase)', value: 'shield-check' },
                    { label: 'Lock (Secure & Protected)', value: 'lock' },
                    { label: 'Badge Check (Authenticity / Certified Quality)', value: 'badge-check' },

                    // Shipping & Delivery
                    { label: 'Truck (Free / Fast Delivery)', value: 'truck' },
                    { label: 'Package (Carefully Packed Orders)', value: 'package' },
                    { label: 'Package Check (Safe & Confirmed Delivery)', value: 'package-check' },
                    { label: 'Plane (Express / International Shipping)', value: 'plane' },
                    { label: 'Clock (On-Time / Quick Dispatch)', value: 'clock' },

                    // Customer Support
                    { label: 'Support (Customer Assistance)', value: 'support' },
                    { label: 'Headphones (Dedicated Customer Support)', value: 'headphones' },
                    { label: 'Headset (Expert Assistance)', value: 'headset' },
                    { label: 'Message Circle (Chat / WhatsApp Support)', value: 'message-circle' },
                    { label: 'Phone (Call Support / Contact Us)', value: 'phone' },

                    // Payments
                    { label: 'Credit Card (Secure Online Payments)', value: 'credit-card' },
                    { label: 'Wallet (Multiple Payment Options)', value: 'wallet' },
                    { label: 'Banknote (Cash on Delivery / Cash Payments)', value: 'banknote' },
                    { label: 'Indian Rupee (Best Price / INR Pricing)', value: 'indian-rupee' },

                    // Quality & Trust
                    { label: 'Award (Award-Winning Products)', value: 'award' },
                    { label: 'Medal (Premium Product Quality)', value: 'medal' },
                    { label: 'Gem (Premium / Carefully Selected Products)', value: 'gem' },
                    { label: 'Star (Customer Satisfaction / Top Rated)', value: 'star' },
                    { label: 'Check Circle (Quality Checked / Verified)', value: 'check-circle' },

                    // Returns & Refunds
                    { label: 'Refresh (Easy Returns / Exchanges)', value: 'refresh-cw' },
                    { label: 'Rotate (Hassle-Free Replacement)', value: 'rotate-ccw' },
                    { label: 'Repeat (Repeat Orders / Easy Reordering)', value: 'repeat' },

                    // Shopping & Offers
                    { label: 'Shopping Bag (Shop with Confidence)', value: 'shopping-bag' },
                    { label: 'Shopping Cart (Easy & Convenient Shopping)', value: 'shopping-cart' },
                    { label: 'Gift (Free Gift / Special Offers)', value: 'gift' },

                    // Sustainability
                    { label: 'Leaf (Eco-Friendly Products)', value: 'leaf' },
                    { label: 'Recycle (Recyclable / Sustainable Packaging)', value: 'recycle' },
                    { label: 'Sprout (Naturally Grown / Organic Products)', value: 'sprout' },
                  ],
                },
              ],
            },
            {
              name: 'relatedProducts',
              type: 'relationship',
              filterOptions: ({ id }) => {
                if (id) {
                  return {
                    id: {
                      not_in: [id],
                    },
                  }
                }

                return {
                  id: {
                    exists: true,
                  },
                }
              },
              hasMany: true,
              relationTo: 'products',
            },
          ],
          label: 'Product Details',
        },
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              hasGenerateFn: true,
            }),
            MetaImageField({
              relationTo: 'media',
            }),
            MetaDescriptionField({}),
            PreviewField({
              hasGenerateFn: true,
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'categories',
      type: 'relationship',
      admin: {
        position: 'sidebar',
        sortOptions: 'title',
      },
      hasMany: true,
      relationTo: 'categories',
    },
    slugField(),
  ],
})