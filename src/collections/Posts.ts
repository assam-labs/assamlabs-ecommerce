import { MetaDescriptionField, OverviewField } from '@payloadcms/plugin-seo/fields'
import {
    BoldFeature,
    EXPERIMENTAL_TableFeature,
    FixedToolbarFeature,
    HeadingFeature,
    HorizontalRuleFeature,
    InlineToolbarFeature,
    ItalicFeature,
    LinkFeature,
    OrderedListFeature,
    UnderlineFeature,
    UnorderedListFeature,
    UploadFeature,
    lexicalEditor,
} from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'
import { slugify } from 'payload/shared'

import { generatePreviewPath } from '@/utilities/generatePreviewPath'

export const Posts: CollectionConfig = {
    slug: 'posts',

    access: {
        read: ({ req }) => {
            if (req.user) {
                return true
            }

            return {
                _status: {
                    equals: 'published',
                },
            }
        },
    },

    admin: {
        useAsTitle: 'title',
        defaultColumns: ['title', 'author', 'publishedAt', '_status'],

        livePreview: {
            url: ({ data, req }) =>
                generatePreviewPath({
                    slug: data?.slug,
                    collection: 'posts',
                    req,
                }),
        },

        preview: (data, { req }) =>
            generatePreviewPath({
                slug: data?.slug as string,
                collection: 'posts',
                req,
            }),
    },

    versions: {
        drafts: true,
    },

    fields: [
        {
            name: 'title',
            type: 'text',
            required: true,
        },


        {
            name: 'content',
            type: 'richText',
            required: true,
            editor: lexicalEditor({
                features: ({ rootFeatures }) => [
                    ...rootFeatures,
                    BoldFeature(),
                    ItalicFeature(),
                    UnderlineFeature(),
                    OrderedListFeature(),
                    UnorderedListFeature(),
                    LinkFeature(),
                    HeadingFeature({
                        enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'],
                    }),
                    FixedToolbarFeature(),
                    InlineToolbarFeature(),
                    HorizontalRuleFeature(),
                    EXPERIMENTAL_TableFeature(),
                    UploadFeature({
                        collections: {
                            media: {
                                fields: [],
                            },
                        },
                    }),
                ],
            }),
        },

        {
            name: 'featuredImage',
            type: 'upload',
            relationTo: 'media',
            required: true,
        },

        {
            name: 'displayStyle',
            type: 'select',
            defaultValue: 'twoColumns',
            options: [
                {
                    label: 'One Column',
                    value: 'oneColumn',
                },
                {
                    label: 'Two Columns',
                    value: 'twoColumns',
                },
            ],
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'author',
            type: 'relationship',
            relationTo: 'users',
            required: true,
            admin: {
                position: 'sidebar',
            },
            filterOptions: {
                roles: {
                    contains: 'admin',
                },
            },
        },

        {
            name: 'publishedAt',
            type: 'date',
            required: true,
            admin: {
                position: 'sidebar',
                date: {
                    pickerAppearance: 'dayAndTime',
                },
            },
        },

        {
            name: 'slug',
            type: 'text',
            required: true,
            unique: true,
            admin: {
                position: 'sidebar',
            },
            hooks: {
                beforeValidate: [
                    ({ value, data }) => {
                        if (!value && data?.title) {
                            return slugify(data.title)
                        }

                        return value
                    },
                ],
            },
        },

        {
            name: 'meta',
            type: 'group',
            label: 'SEO',
            admin: {
                position: 'sidebar',
            },
            fields: [
                OverviewField({
                    titlePath: 'title',
                    descriptionPath: 'meta.description',
                    imagePath: 'featuredImage',
                }),

                MetaDescriptionField({}),


            ],
        },
    ],

    timestamps: true,
}