import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schema} from './sanity/schemaTypes'

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'your-project-id'
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'

export default defineConfig({
  name: 'hiu-cms',
  title: 'HIU CMS',
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: S => S.list().title('Content').items([
        ...S.documentTypeListItems().filter(item => item.getId() !== 'teamCategoryOrder'),
        S.listItem().title('University Team Category Order').child(
          S.document().schemaType('teamCategoryOrder').documentId('teamCategoryOrder'),
        ),
      ]),
    }),
  ],
  schema,
  document: {
    newDocumentOptions: options => options.filter(option => option.templateId !== 'teamCategoryOrder'),
    actions: (actions, context) => context.schemaType === 'teamCategoryOrder'
      ? actions.filter(action => action.action !== 'duplicate')
      : actions,
  },
})
