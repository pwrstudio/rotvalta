<script lang="ts">
  import { fly } from "svelte/transition"
  import PlaceMap, {
    type Focus,
    type Overlay,
  } from "#lib/components/PlaceMap/PlaceMap.svelte"
  import { projectionPoints } from "#lib/map/projections.ts"
  import {
    connectedSlots,
    connectedSlotsPhone,
    floatingSlots,
  } from "#lib/map/overlays.ts"
  import { renderBlockText, urlFor } from "#lib/modules/sanity/index.ts"
  import type { ArchivalNote, FieldNote } from "#lib/types/sanity.types.ts"

  type Note = ArchivalNote | FieldNote

  let { data }: { data: { archivalNotes: Note[]; fieldNotes: Note[] } } = $props()

  // Material for the overlays: the existing notes, alternating between the
  // archive and the field so both kinds end up on the map. Which note lands
  // where is a placeholder until the pairing is decided editorially.
  const notes = $derived.by(() => {
    const archival = (data.archivalNotes ?? []).filter((note) => note?.mainImage)
    const field = (data.fieldNotes ?? []).filter((note) => note?.mainImage)
    const mixed: Note[] = []
    for (let i = 0; i < Math.max(archival.length, field.length); i++) {
      if (field[i]) mixed.push(field[i])
      if (archival[i]) mixed.push(archival[i])
    }
    return mixed
  })

  // Desktop shows the square with the buildings around it, from Konstmuseet
  // on the left to past the projection points. A phone zooms in on the
  // projection points alone.
  const FOCUS_DESKTOP: Focus = { x: -118, y: -96, width: 276, height: 192 }
  const FOCUS_PHONE: Focus = { x: -2, y: -75, width: 134, height: 150 }

  // The server always renders the desktop layout; a phone switches on load.
  let phone = $state(false)
  $effect(() => {
    const query = window.matchMedia("(max-width: 800px)")
    const update = () => (phone = query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  })

  const overlays = $derived.by(() => {
    const connected = phone ? connectedSlotsPhone : connectedSlots
    const slots = [
      ...projectionPoints.map((point) => ({
        ...connected[point.id],
        anchor: { x: point.x, y: point.y },
      })),
      ...(phone ? [] : floatingSlots),
    ]
    return slots.flatMap((slot, i): Overlay[] => {
      const note = notes[i]
      if (!note) return []
      return [
        {
          ...slot,
          id: note._id,
          title: note.title_se ?? "",
          src: urlFor(note.mainImage).width(320).height(320).url(),
        },
      ]
    })
  })

  let selected: string | null = $state(null)

  const current = $derived(notes.find((note) => note._id === selected) ?? null)

  // Each note opens at its top, also when switching from one read further down.
  let panel: HTMLElement | undefined = $state()
  $effect(() => {
    if (selected && panel) panel.scrollTop = 0
  })

  // On a phone the panel slides up from the bottom edge; on desktop it just
  // appears.
  function slide(node: Element) {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    return fly(node, {
      y: "100%",
      opacity: 1,
      duration: phone && !still ? 350 : 0,
    })
  }
</script>

<svelte:head>
  <title>Rotvälta</title>
</svelte:head>

<main>
  <header>
    <h1>ROTVÄLTA <span>/ föreställning</span></h1>
  </header>

  <div class="map">
    <PlaceMap
      points={projectionPoints}
      {overlays}
      focus={phone ? FOCUS_PHONE : FOCUS_DESKTOP}
      bind:selected
    />
  </div>

  {#if current}
    <aside aria-live="polite" bind:this={panel} transition:slide>
      <button class="close" onclick={() => (selected = null)} aria-label="Stäng">×</button>
      <h2>{current.title_se}</h2>
      <img src={urlFor(current.mainImage).width(800).url()} alt="" />
      <div class="text">{@html renderBlockText(current.content_se?.content)}</div>
    </aside>
  {/if}
</main>

<style>
  main {
    position: relative;
    width: 100dvw;
    height: 100dvh;
    overflow: hidden;
  }

  header {
    position: absolute;
    top: var(--outer-margin);
    left: var(--outer-margin);
    z-index: 1;
    pointer-events: none;

    h1 {
      font-size: var(--font-size-mid);

      span {
        font-style: italic;
      }
    }
  }

  .map {
    width: 100%;
    height: 100%;
  }

  aside {
    position: absolute;
    top: var(--outer-margin);
    right: var(--outer-margin);
    bottom: var(--outer-margin);
    width: min(420px, 40vw);
    padding: var(--outer-margin);
    background: var(--background-color);
    border: 1px solid var(--foreground-color);
    z-index: 2;

    overflow-y: auto;

    h2 {
      margin-bottom: var(--inner-margin);
      padding-right: var(--outer-margin);
    }

    img {
      display: block;
      width: 100%;
      height: auto;
      margin-bottom: var(--inner-margin);
    }

    .close {
      position: absolute;
      top: var(--inner-margin);
      right: var(--inner-margin);
      font-size: var(--font-size-mid);
      line-height: 1;
      cursor: pointer;
    }

    @media (max-width: 800px) {
      top: auto;
      left: 0;
      right: 0;
      bottom: 0;
      width: auto;
      min-height: 35dvh;
      /* Stops short of the top so the title over the map stays visible. */
      max-height: calc(
        100dvh - var(--outer-margin) * 2 - var(--font-size-mid) * 1.5
      );
      border-width: 1px 0 0;
      overscroll-behavior: contain;
    }
  }
</style>
