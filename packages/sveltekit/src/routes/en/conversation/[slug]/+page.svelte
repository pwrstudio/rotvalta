<script lang="ts">
  import { LANGUAGE } from "#lib/enums/index.ts"
  import type { Conversation } from "#lib/types/sanity.types.ts"
  import { languageStore } from "#lib/stores/index.ts"
  languageStore.set(LANGUAGE.ENGLISH)

  import PopUpConversation from "#lib/components/PopUp/PopUpConversation.svelte"
  import Metadata from "#lib/components/Metadata/Metadata.svelte"

  export let data: {
    conversation: Conversation
  }

  $: conversation = data.conversation
  $: language = $languageStore
</script>

<Metadata page={conversation} {language} />
<PopUpConversation page={conversation} {language} />
