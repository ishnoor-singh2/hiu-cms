// Migrate teamMember.introduction from a plain string to { en, de } object.
// Existing string content is preserved as `introduction.de`. The English text
// comes from scripts/team-intro-en.ts (translated separately).
//
// Default is dry-run. Pass --apply to write patches.
//
// Run with:
//   npx tsx scripts/migrateTeamIntros.ts            (dry run)
//   npx tsx scripts/migrateTeamIntros.ts --apply    (write patches)

import { config as loadEnv } from 'dotenv'
import { resolve } from 'node:path'
import { createClient } from '@sanity/client'
import { introductionsEN } from './team-intro-en'

loadEnv({ path: resolve(__dirname, '../.env.local') })

const apply = process.argv.includes('--apply')

const client = createClient({
  projectId: process.env.SANITY_STUDIO_PROJECT_ID!,
  dataset: process.env.SANITY_STUDIO_DATASET!,
  apiVersion: '2024-01-01',
  token: process.env.SANITY_API_TOKEN!,
  useCdn: false,
})

type Row = {
  _id: string
  slug: string
  name: string
  introduction: unknown
}

async function run() {
  const rows = await client.fetch<Row[]>(
    `*[_type=="teamMember"] | order(name asc){
      _id,
      "slug": slug.current,
      name,
      introduction
    }`,
  )

  const toMigrate: Row[] = []
  const skippedEmpty: Row[] = []
  const skippedAlreadyMigrated: Row[] = []
  const missingTranslation: Row[] = []

  for (const r of rows) {
    if (r.introduction == null || r.introduction === '') {
      skippedEmpty.push(r)
      continue
    }
    if (typeof r.introduction === 'object') {
      skippedAlreadyMigrated.push(r)
      continue
    }
    if (typeof r.introduction !== 'string') continue

    const en = introductionsEN[r.slug]
    if (!en) {
      missingTranslation.push(r)
      continue
    }
    toMigrate.push(r)
  }

  console.log('--- summary ---')
  console.log(`total docs:              ${rows.length}`)
  console.log(`empty (no intro):        ${skippedEmpty.length}`)
  console.log(`already object-shaped:   ${skippedAlreadyMigrated.length}`)
  console.log(`missing EN translation:  ${missingTranslation.length}`)
  console.log(`ready to migrate:        ${toMigrate.length}`)

  if (missingTranslation.length > 0) {
    console.log('\nMissing translations for:')
    for (const r of missingTranslation) console.log(`  - ${r.slug} (${r.name})`)
    console.log('\nAborting — add translations to scripts/team-intro-en.ts first.')
    process.exit(1)
  }

  if (toMigrate.length === 0) {
    console.log('\nNothing to do.')
    return
  }

  if (!apply) {
    console.log('\n--- dry run (pass --apply to write) ---')
    for (const r of toMigrate) {
      const de = (r.introduction as string).slice(0, 60).replace(/\n/g, ' ')
      const en = introductionsEN[r.slug].slice(0, 60).replace(/\n/g, ' ')
      console.log(`  ${r.slug}`)
      console.log(`    de: ${de}…`)
      console.log(`    en: ${en}…`)
    }
    return
  }

  console.log('\n--- applying patches ---')
  for (const r of toMigrate) {
    const de = r.introduction as string
    const en = introductionsEN[r.slug]
    try {
      await client.patch(r._id).set({ introduction: { en, de } }).commit()
      console.log(`  ✓ ${r.slug}`)
    } catch (err) {
      console.error(`  ✗ ${r.slug}:`, (err as Error).message)
      throw err
    }
  }
  console.log(`\nDone. Migrated ${toMigrate.length} document(s).`)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
