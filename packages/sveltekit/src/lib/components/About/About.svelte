<script lang="ts">
  import { LANGUAGE } from "#lib/enums/index.ts"
  import type { Homepage } from "#lib/types/sanity.types.ts"
  import { renderBlockText } from "#lib/modules/sanity/index.ts"
  import Logos from "#lib/components/About/Logos.svelte"

  export let language: LANGUAGE
  export let homepage: Homepage

  $: title =
    language === LANGUAGE.ENGLISH ? homepage.title_en : homepage.title_se
  $: subTitle =
    language === LANGUAGE.ENGLISH ? homepage.subTitle_en : homepage.subTitle_se
  $: content =
    language === LANGUAGE.ENGLISH
      ? (homepage.content_en?.content ?? [])
      : (homepage.content_se?.content ?? [])
</script>

<div class="about">
  <div class="inner">
    <!-- TITLE -->
    <div class="title">
      <h1>{title}</h1>
      <span class="divider">/</span>
      <h2>{subTitle}</h2>
    </div>

    <!-- CONTENT -->
    <div class="content">
      {@html renderBlockText(content)}
      <!-- <a class="read-more">Read more</div> -->
    </div>

    <!-- LOGOS -->
    <div class="logos">
      <Logos logos={homepage.logos} />
    </div>
  </div>
</div>

<style>
  .about {
    height: 100%;
    margin-right: var(--total-margin);
    width: 50ch;
    padding-inline: var(--total-margin);
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;

    @media (max-width: 800px) {
      display: none;
    }

    .title {
      margin-bottom: 2em;

      h1,
      h2 {
        display: inline-block;
      }

      .divider {
        font-size: var(--font-size-large);
      }
    }
  }
</style>
