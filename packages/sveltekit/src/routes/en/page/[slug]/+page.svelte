<script lang="ts">
  import { LANGUAGE } from "#lib/enums/index.ts"
  import type { Page } from "#lib/types/sanity.types.ts"
  import { languageStore } from "#lib/stores/index.ts"
  languageStore.set(LANGUAGE.ENGLISH)

  import PopUp from "#lib/components/PopUp/PopUp.svelte"
  import Metadata from "#lib/components/Metadata/Metadata.svelte"

  export let data: {
    page: Page
  }

  $: page = data.page
  $: language = $languageStore
</script>

<Metadata {page} {language} />
<PopUp {page} {language} />
