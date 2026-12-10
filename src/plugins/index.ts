import { ecommercePlugin } from '@payloadcms/plugin-ecommerce'
import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { Plugin } from 'payload'

// import { stripeAdapter } from '@payloadcms/plugin-ecommerce/payments/stripe'
import { adminOnlyFieldAccess } from '@/access/adminOnlyFieldAccess'
import { adminOrPublishedStatus } from '@/access/adminOrPublishedStatus'
import { customerOnlyFieldAccess } from '@/access/customerOnlyFieldAccess'
import { isAdmin } from '@/access/isAdmin'
import { isDocumentOwner } from '@/access/isDocumentOwner'
import { Media } from '@/collections/Media'
import { ProductsCollection } from '@/collections/Products'
import { Page, Product } from '@/payload-types'
import { razorpayAdapter } from '@/payments/razorpayAdapter'
import { getServerSideURL } from '@/utilities/getURL'
import { s3Storage } from '@payloadcms/storage-s3'
import { randomInt, randomUUID } from 'node:crypto'

const buildR2URL = ({
  filename,
  prefix,
}: {
  filename?: string | null
  prefix?: string | null
}) => {
  const base = process.env.R2_PUBLIC_BASE_URL!

  if (!filename) return base

  return `${base}/${prefix ? `${prefix}/` : ''}${filename}`
}

const generateTitle: GenerateTitle<Product | Page> = ({ doc }) => {
  return doc?.title ? `${doc.title} | Payload Ecommerce Template` : 'Payload Ecommerce Template'
}

const generateURL: GenerateURL<Product | Page> = ({ doc }) => {
  const url = getServerSideURL()

  return doc?.slug ? `${url}/${doc.slug}` : url
}

export const plugins: Plugin[] = [
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  formBuilderPlugin({
    fields: {
      payment: false,
    },
    formSubmissionOverrides: {
      access: {
        delete: isAdmin,
        read: isAdmin,
        update: isAdmin,
      },
      admin: {
        group: 'Content',
      },
    },
    formOverrides: {
      access: {
        delete: isAdmin,
        read: isAdmin,
        update: isAdmin,
        create: isAdmin,
      },
      admin: {
        group: 'Content',
      },
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'confirmationMessage') {
            return {
              ...field,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    FixedToolbarFeature(),
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                  ]
                },
              }),
            }
          }
          return field
        })
      },
    },
  }),
  ecommercePlugin({
    currencies: {
      defaultCurrency: 'INR',
      supportedCurrencies: [
        {
          code: 'INR',
          label: 'Indian Rupee',
          symbol: '₹',
          decimals: 2,
        },
        {
          code: 'USD',
          label: 'US Dollar',
          symbol: '$',
          decimals: 2,
        },
      ],
    },
    access: {
      adminOnlyFieldAccess,
      adminOrPublishedStatus,
      customerOnlyFieldAccess,
      isAdmin,
      isDocumentOwner,
    },
    customers: {
      slug: 'users',
    },
    orders: {
      ordersCollectionOverride: ({ defaultCollection }) => ({
        ...defaultCollection,
        admin: {
          ...defaultCollection.admin,
          useAsTitle: 'orderId',
        },
        fields: [
          ...defaultCollection.fields,
          {
            name: 'orderId',
            type: 'text',
            unique: true,
            index: true,
            admin: {
              position: 'sidebar',
              readOnly: true,
            },
            hooks: {
              beforeValidate: [
                ({ value, operation }) => {
                  if (operation === 'create' && !value) {
                    const storeCode = '100'
                    const year = new Date().getFullYear()
                    const timestamp = Date.now()
                    const suffix = randomInt(100, 1000)

                    return `${storeCode}-${year}-${timestamp}${suffix}`
                  }

                  return value
                },
              ],
            },
          },
          {
            name: 'accessToken',
            type: 'text',
            unique: true,
            index: true,
            admin: {
              position: 'sidebar',
              readOnly: true,
            },
            hooks: {
              beforeValidate: [
                ({ value, operation }) => {
                  if (operation === 'create' && !value) {
                    return randomUUID()
                  }

                  return value
                },
              ],
            },
          },
        ],
      }),
    },

    payments: {
      paymentMethods: [
        razorpayAdapter({
          keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
          keySecret: process.env.RAZORPAY_KEY_SECRET!,
        }),
      ],
    },
    products: {
      productsCollectionOverride: ProductsCollection,
    },


  }),






  // Hide the default Ecommerce plugin Footer Global from the admin panel (using our custom Footer Global instead).
  (config) => {
    const footer = config.globals?.find((global) => global.slug === 'footer')

    if (footer) {
      footer.admin = {
        ...footer.admin,
        hidden: true,
      }
    }

    return config
  },




  // Hide the default Ecommerce plugin Footer Global from the admin panel (using our custom Footer Global instead).
  (config) => {
    const header = config.globals?.find((global) => global.slug === 'header')

    if (header) {
      header.admin = {
        ...header.admin,
        hidden: true,
      }
    }

    return config
  },


  // Inline Plugin to safely extend variant collections generated by the ecommerce plugin
  (config) => {
    const variantTypes = config.collections?.find((c) => c.slug === 'variantTypes')
    const variantOptions = config.collections?.find((c) => c.slug === 'variantOptions')
    const variants = config.collections?.find((c) => c.slug === 'variants')

    if (variantTypes) {
      variantTypes.fields.push(
        {
          name: 'uiStyle',
          type: 'select',
          defaultValue: 'text',
          options: [
            { label: 'Text Button', value: 'text' },
            { label: 'Color Swatch', value: 'color' },
            { label: 'Icon', value: 'icon' },
            { label: 'Thumbnail Image', value: 'thumbnail' },
          ],
          required: true,
          admin: {
            description: 'Determines how these variants render on the product page grid.',
          },
        },
        {
          name: 'showLabel',
          type: 'checkbox',
          defaultValue: true,
          label: 'Show Label Text',
          admin: {
            description: 'Display the variant name alongside the swatch, icon, or thumbnail.',
            condition: (data) => data.uiStyle !== 'text',
          },
        },
      )
    }

    if (variantOptions) {
      variantOptions.fields.push(
        {
          name: 'colorCode',
          type: 'text',
          label: 'Hex Color Code',
          admin: {
            description: 'Use if the parent Variant Type is set to "Color Swatch" (e.g., #6B5B53).',
          },
        },
        {
          name: 'iconMedia',
          type: 'upload',
          relationTo: 'media',
          label: 'Icon Media',
          admin: {
            description: 'Use if the parent Variant Type is set to "Icon".',
          },
        },
        {
          name: 'thumbnailMedia',
          type: 'upload',
          relationTo: 'media',
          label: 'Thumbnail Media',
          admin: {
            description: 'Use if the parent Variant Type is set to "Thumbnail Image".',
          },
        },
      )
    }

    if (variants) {
      variants.fields.push(
        {
          name: 'weight',
          type: 'number',
          min: 0,
          label: 'Weight (g)',
          admin: {
            description: 'Shipping weight of this specific variant in grams.',
          },
        },
        {
          name: 'length',
          type: 'number',
          min: 0,
          label: 'Length (cm)',
          admin: {
            description: 'Packaged length in centimetres.',
          },
        },
        {
          name: 'width',
          type: 'number',
          min: 0,
          label: 'Width (cm)',
          admin: {
            description: 'Packaged width in centimetres.',
          },
        },
        {
          name: 'height',
          type: 'number',
          min: 0,
          label: 'Height (cm)',
          admin: {
            description: 'Packaged height in centimetres.',
          },
        },
      )
    } else {
      console.warn(
        'Ecommerce plugin: variants collection was not found when adding shipping fields.',
      )
    }

    return config
  },


  s3Storage({
    bucket: process.env.R2_BUCKET!,

    config: {
      endpoint: process.env.R2_ENDPOINT!,
      region: 'auto',

      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
      },
    },

    collections: {
      [Media.slug]: {
        prefix: 'media',
        generateFileURL: buildR2URL,
      },
    },
  })
]