<script lang="ts">
  import { LANGUAGE } from "#lib/enums/index.ts"
  import type { Page } from "#lib/types/sanity.types.ts"

  export let language: LANGUAGE
  export let page: Page

  $: href =
    language === LANGUAGE.ENGLISH
      ? `/en/page/${page.slug?.current ?? ""}`
      : `/page/${page.slug?.current ?? ""}`
  $: title = language === LANGUAGE.ENGLISH ? page.title_en : page.title_se
</script>

<a class="page-link" {href} data-sveltekit-noscroll>{title}</a>

<style>
  .page-link {
    margin-right: 20px;
    color: var(--foreground-color);
    text-decoration: none;

    &:hover {
      color: var(--accent-color);
    }
  }
</style>
