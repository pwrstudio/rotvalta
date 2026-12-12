import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: '4bkz3reu',
    dataset: 'production',
  },
  studioHost: 'rotvalta',
  typegen: {
    // Generated types live in the frontend package, which is their only consumer
    generates: '../sveltekit/src/lib/types/sanity.types.ts',
  },
})
