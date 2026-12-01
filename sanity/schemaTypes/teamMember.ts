import { defineField, defineType } from 'sanity'
import { teamCategories } from './teamCategoryOrder'

const STUDY_CENTER_LABELS = ['Berlin', 'Hamburg', 'München', 'Stuttgart'] as const

export default defineType({
  name: 'teamMember',
  title: 'Team Member',
  type: 'document',
  fields: [
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      validation: (Rule) => Rule.required(),
      options: { source: 'name', maxLength: 96 },
    }),
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      description: 'Full name with titles (e.g. "Prof. Dr. phil. Mariam Hartinger")',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'role',
      title: 'Existing Default Role (shared fallback)',
      type: 'string',
      hidden: ({value}) => value === undefined,
      description: 'Used in both languages until a localized title is entered.',
    }),
    defineField({
      name: 'roleDe',
      title: 'Default Role (German)',
      type: 'string',
    }),
    defineField({
      name: 'roleEn',
      title: 'Default Role (English)',
      type: 'string',
    }),
    defineField({
      name: 'phone',
      title: 'Phone',
      type: 'string',
    }),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'object',
      validation: (Rule) => Rule.required(),
      fields: [
        defineField({
          name: 'url',
          title: 'ImageKit URL',
          type: 'url',
          validation: (Rule) => Rule.required(),
        }),
        defineField({ name: 'alt', title: 'Alt Text', type: 'string' }),
      ],
    }),
    defineField({
      name: 'introduction',
      title: 'Introduction / Bio',
      type: 'object',
      description: 'Bio in English and German. Paragraphs separated by single newlines (preserves legacy format).',
      fields: [
        defineField({
          name: 'en',
          title: 'English',
          type: 'text',
          rows: 10,
        }),
        defineField({
          name: 'de',
          title: 'Deutsch',
          type: 'text',
          rows: 10,
        }),
      ],
    }),
    defineField({
      name: 'memberships',
      title: 'Category Memberships',
      type: 'array',
      description:
        'Where this person appears on the listing page. A person can belong to multiple categories.',
      of: [
        {
          type: 'object',
          name: 'membership',
          fields: [
            {
              name: 'category',
              title: 'Category',
              type: 'string',
              validation: (Rule) => Rule.required(),
              options: {
                list: teamCategories,
                layout: 'dropdown',
              },
            },
            {
              name: 'subcategory',
              title: 'Sub-category (only for Study Centers)',
              type: 'string',
              options: {
                list: STUDY_CENTER_LABELS.map((l) => ({ title: l, value: l })),
              },
            },
            {
              name: 'roleOverride',
              title: 'Existing Role Override (shared fallback)',
              type: 'string',
              hidden: ({value}) => value === undefined,
              description: 'Used in both languages until a localized title is entered.',
            },
            {
              name: 'roleOverrideDe',
              title: 'Role Override (German)',
              type: 'string',
            },
            {
              name: 'roleOverrideEn',
              title: 'Role Override (English)',
              type: 'string',
            },
            {
              name: 'order',
              title: 'Order',
              type: 'number',
              description: 'Lower numbers appear first within the category/subcategory.',
              initialValue: 100,
            },
          ],
          preview: {
            select: {
              category: 'category',
              sub: 'subcategory',
              roleDe: 'roleOverrideDe',
              roleEn: 'roleOverrideEn',
              role: 'roleOverride',
              order: 'order',
            },
            prepare({ category, sub, roleDe, roleEn, role, order }) {
              const displayRole = roleDe || roleEn || role
              return {
                title: [category, sub].filter(Boolean).join(' / '),
                subtitle: [displayRole && `role: ${displayRole}`, `order: ${order}`].filter(Boolean).join(' · '),
              }
            },
          },
        },
      ],
    }),
  ],
  preview: {
    select: { title: 'name', roleDe: 'roleDe', roleEn: 'roleEn', role: 'role' },
    prepare({ title, roleDe, roleEn, role }) {
      return { title: title || 'Untitled', subtitle: roleDe || roleEn || role }
    },
  },
})
