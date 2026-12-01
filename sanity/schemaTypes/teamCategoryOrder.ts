import {defineField, defineType} from 'sanity'

export const teamCategories = [
  {value: 'praesidium', title: 'Presidium'},
  {value: 'geschaeftsfuehrung', title: 'Managing Directors'},
  {value: 'headOfDepartments', title: 'Heads of Departments'},
  {value: 'programDirectors', title: 'Programme Directors'},
  {value: 'faculty', title: 'Faculty'},
  {value: 'research', title: 'Scientific Research & Consulting'},
  {value: 'internationalOffice', title: 'International Office'},
  {value: 'management', title: 'Management'},
  {value: 'centralAdmin', title: 'Central University Administration'},
  {value: 'marketingSales', title: 'Marketing & Sales'},
  {value: 'studyCenters', title: 'Study Centers'},
  {value: 'equalOpportunities', title: 'Equal Opportunities Officer'},
]

export default defineType({
  name: 'teamCategoryOrder',
  title: 'University Team Category Order',
  type: 'document',
  fields: [
    defineField({
      name: 'categories',
      title: 'Category order',
      description: 'Drag categories into order, then publish to update both languages. Empty categories stay hidden.',
      type: 'array',
      options: {disableActions: ['add', 'addBefore', 'addAfter', 'remove', 'duplicate']},
      of: [
        {
          type: 'object',
          name: 'entry',
          fields: [
            {name: 'category', type: 'string', readOnly: true, options: {list: teamCategories}},
          ],
          preview: {
            select: {key: 'category'},
            prepare: ({key}) => ({
              title: teamCategories.find(category => category.value === key)?.title || key,
            }),
          },
        },
      ],
      initialValue: teamCategories.map(({value}) => ({_type: 'entry', _key: value, category: value})),
      validation: rule => rule.required().length(teamCategories.length).unique(),
    }),
  ],
  preview: {prepare: () => ({title: 'University Team Category Order'})},
})
