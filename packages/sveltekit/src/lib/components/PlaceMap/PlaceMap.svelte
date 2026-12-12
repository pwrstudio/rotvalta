<script lang="ts">
  import { placeMap } from "#lib/map/index.ts"
  import type { ProjectionPoint } from "#lib/map/projections.ts"

  /** A round image laid over the map. `anchor` joins it to a projection point. */
  export type Overlay = {
    id: string
    x: number
    y: number
    r: number
    src: string
    title: string
    anchor?: { x: number; y: number }
  }

  /** The part of the map that must always be visible, in map metres. */
  export type Focus = { x: number; y: number; width: number; height: number }

  let {
    points,
    overlays = [],
    focus,
    selected = $bindable(null),
  }: {
    points: ProjectionPoint[]
    overlays?: Overlay[]
    focus: Focus
    /** Id of the selected overlay. */
    selected?: string | null
  } = $props()

  const { layers, trees, labels } = placeMap

  // Screens with another shape than the focus box simply see more of the
  // surroundings, because the drawing extends beyond it.
  const viewBox = $derived(`${focus.x} ${focus.y} ${focus.width} ${focus.height}`)

  const select = (id: string) => {
    selected = selected === id ? null : id
  }

  const onKey = (event: KeyboardEvent, id: string) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      select(id)
    }
  }

  // The overlay joined to a projection point, if any.
  const overlayAt = (point: ProjectionPoint) =>
    overlays.find(
      (overlay) => overlay.anchor?.x === point.x && overlay.anchor?.y === point.y,
    )
</script>

<figure class="place-map">
  <svg {viewBox} preserveAspectRatio="xMidYMid meet" role="group" aria-label="Karta över Götaplatsen">
    <g class="ground" aria-hidden="true">
      <path class="green" d={layers.green} />
      <path class="square" d={layers.square} />
      <path class="steps" d={layers.steps} />
      <path class="lanes" d={layers.lanes} />
      <path class="streets" d={layers.streets} />
      <path class="paths" d={layers.paths} />
      <path class="stairs" d={layers.stairs} />
      <path class="water" d={layers.water} />
      <path class="buildings" d={layers.buildings} />
      <path class="landmarks" d={layers.landmarks} />
      {#each trees as [x, y]}
        <circle class="tree" cx={x} cy={y} r="2.2" />
      {/each}
      {#each labels as label}
        <text class="label" x={label.at[0]} y={label.at[1]}>{label.name}</text>
      {/each}
    </g>

    <g class="links" aria-hidden="true">
      {#each overlays as overlay (overlay.id)}
        {#if overlay.anchor}
          <line
            class:active={selected === overlay.id}
            x1={overlay.anchor.x}
            y1={overlay.anchor.y}
            x2={overlay.x}
            y2={overlay.y}
          />
        {/if}
      {/each}
    </g>

    <g class="points" aria-hidden="true">
      {#each points as point (point.id)}
        {@const overlay = overlayAt(point)}
        <g class="point" class:active={overlay && selected === overlay.id}>
          <circle class="pool" cx={point.x} cy={point.y} r="7.5" />
          <circle class="dot" cx={point.x} cy={point.y} r="2.4" />
        </g>
      {/each}
    </g>

    <g class="overlays">
      {#each overlays as overlay (overlay.id)}
        <g
          class="overlay"
          class:active={selected === overlay.id}
          role="button"
          tabindex="0"
          aria-label={overlay.title}
          aria-pressed={selected === overlay.id}
          onclick={() => select(overlay.id)}
          onkeydown={(event) => onKey(event, overlay.id)}
        >
          <clipPath id="overlay-{overlay.id}">
            <circle cx={overlay.x} cy={overlay.y} r={overlay.r} />
          </clipPath>
          <image
            href={overlay.src}
            x={overlay.x - overlay.r}
            y={overlay.y - overlay.r}
            width={overlay.r * 2}
            height={overlay.r * 2}
            preserveAspectRatio="xMidYMid slice"
            clip-path="url(#overlay-{overlay.id})"
          />
          <circle class="ring" cx={overlay.x} cy={overlay.y} r={overlay.r} />
        </g>
      {/each}
    </g>
  </svg>
</figure>

<style>
  .place-map {
    position: relative;
    margin: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: var(--background-color);

    svg {
      display: block;
      width: 100%;
      height: 100%;
      /* Let the drawing run past the focus box to the edges of the page. */
      overflow: visible;
    }
  }

  .ground {
    pointer-events: none;

    path {
      fill: none;
      fill-rule: evenodd;
    }

    .green {
      fill: #eef1ec;
    }

    .square {
      fill: #ededed;
    }

    .steps {
      fill: #dedede;
    }

    .streets,
    .lanes {
      stroke: #e4e4e4;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .streets {
      stroke-width: 7;
    }

    .lanes {
      stroke-width: 3.5;
    }

    .paths {
      stroke: #cfcfcf;
      stroke-width: 0.4;
    }

    .stairs {
      stroke: #b5b5b5;
      stroke-width: 2;
      stroke-dasharray: 0.5 0.6;
    }

    .water {
      fill: #cfd6d9;
    }

    .buildings {
      fill: #d4d4d4;
    }

    .landmarks {
      fill: #9c9c9c;
    }

    .tree {
      fill: #c4cfc0;
    }

    .label {
      font-family: var(--font-family-normal);
      font-size: 4.2px;
      text-anchor: middle;
      dominant-baseline: middle;
      fill: var(--background-color);
    }
  }

  .links line {
    stroke: var(--foreground-color);
    stroke-width: 0.35;

    &.active {
      stroke: var(--accent-color);
      stroke-width: 0.7;
    }
  }

  .point {
    .pool {
      fill: var(--accent-color);
      opacity: 0.22;
      transition: opacity 0.2s ease;
    }

    .dot {
      fill: var(--accent-color);
      stroke: var(--background-color);
      stroke-width: 0.6;
    }

    &.active .pool {
      opacity: 0.6;
    }
  }

  .overlay {
    cursor: pointer;
    outline: none;

    image {
      filter: grayscale(1);
      transition: filter 0.2s ease;
    }

    .ring {
      fill: none;
      stroke: var(--foreground-color);
      stroke-width: 0.35;
    }

    &:hover image,
    &:focus-visible image,
    &.active image {
      filter: none;
    }

    &:focus-visible .ring,
    &.active .ring {
      stroke: var(--accent-color);
      stroke-width: 1;
    }
  }
</style>
