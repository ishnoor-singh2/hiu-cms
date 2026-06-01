// Read-only dump of current teamMember.introduction strings.
// Writes scripts/team-intros.json for review / translation.
// Run with: npx tsx scripts/dumpTeamIntros.ts

import { config as loadEnv } from 'dotenv'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createClient } from '@sanity/client'

loadEnv({ path: resolve(__dirname, '../.env.local') })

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

  const out = rows.map((r) => ({
    _id: r._id,
    slug: r.slug,
    name: r.name,
    introductionType: typeof r.introduction,
    introductionIsObject:
      r.introduction !== null && typeof r.introduction === 'object',
    introduction: r.introduction,
  }))

  const path = resolve(__dirname, 'team-intros.json')
  writeFileSync(path, JSON.stringify(out, null, 2))
  console.log(`Wrote ${out.length} record(s) to ${path}`)

  const withString = out.filter((r) => r.introductionType === 'string')
  const withObject = out.filter((r) => r.introductionIsObject)
  const empty = out.filter(
    (r) => r.introduction == null || r.introduction === '',
  )
  console.log(
    `  string intros: ${withString.length}, object intros: ${withObject.length}, empty: ${empty.length}`,
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
