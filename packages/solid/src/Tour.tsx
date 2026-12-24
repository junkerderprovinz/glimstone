import { createEffect, createMemo, createSignal, createUniqueId, For, on, onCleanup, onMount, Show } from "solid-js";
import * as tour from "@zag-js/tour";
import { normalizeProps, useMachine } from "@zag-js/solid";
import { TOUR_TEXT, pageDir, tourDots, tourSpotlight, tourSteps, watchButtonRowFit, type TourStep, type TourText } from "@glimstone/core";
import { Badge } from "./Badge.tsx";
import { Button } from "./Button.tsx";
import { IconBack, IconCheck, IconForward } from "./glyphs.tsx";
import { Lift } from "./Lift.tsx";

export type { TourStep, TourText } from "@glimstone/core";

// A short walk through a screen, one step a part of it, such as the first
// start of a new page. The page behind is darkened and blurred like the page
// behind a window, with the part the step points at left clear, and the step
// is a small window beside it: its title in the notch, Skip, the step's own
// action, Back and Next in its foot. The part a step points at still takes a press.

export interface TourProps {
  steps: readonly TourStep[];
  /** Turning it on starts the tour at its first step. It turns off once the tour ends. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called with the place of each step the tour walks to, counted from 0. */
  onStep?: (index: number) => void;
  text?: Partial<TourText>;
}

export function Tour(props: TourProps) {
  const words = () => ({ ...TOUR_TEXT, ...props.text });
  const id = createUniqueId();
  const [at, setAt] = createSignal(0);
  const service = useMachine(tour.machine, () => ({
    id,
    dir: pageDir(),
    steps: tourSteps(props.steps),
    ...tourSpotlight(props.steps, at()),
    onStepChange: (d: { stepIndex: number }) => {
      setAt(d.stepIndex);
      props.onStep?.(d.stepIndex);
    },
    onStatusChange: (d: { status: string }) => {
      if (d.status === "dismissed" || d.status === "completed" || d.status === "skipped") {
        props.onOpenChange(false);
      }
    },
  }));
  const api = createMemo(() => tour.connect(service, normalizeProps));
  // The machine ends a tour through its close trigger. Next on the last step
  // would only stay where it is.
  const end = () => (api().getCloseTriggerProps().onClick as () => void)();
  createEffect(on(() => props.open, (open) => open && !api().open && api().start()));
  return (
    <Show when={api().open && api().step}>
      {(step) => (
        <Lift>
          <div data-glim="Tour" class="glim-tour-layer">
            <div {...api().getBackdropProps()} class="glim-tour-backdrop" />
            <div {...api().getSpotlightProps()} class="glim-tour-spotlight" />
            <div {...api().getPositionerProps()} class="glim-tour-positioner">
              <div {...api().getContentProps()} class="glim-tour">
                <h2 {...api().getTitleProps()} class="glim-panel-heading">
                  <Badge tone="heading" size="heading" wrap>
                    {step().title}
                  </Badge>
                </h2>
                <p {...api().getDescriptionProps()} class="glim-tour-text">
                  {step().description}
                </p>
                <div {...api().getProgressTextProps()} class="glim-tour-progress">
                  <span class="glim-sr-only">{words().progress(api().stepIndex + 1, api().totalSteps)}</span>
                  <For each={tourDots(api().totalSteps, api().stepIndex)}>
                    {(current) => <span aria-hidden="true" class="glim-tour-dot" data-current={current || undefined} />}
                  </For>
                </div>
                <div ref={(el) => onMount(() => onCleanup(watchButtonRowFit(el)))} class="glim-window-actions glim-tour-foot">
                  <Show when={!api().lastStep}>
                    <Button label={words().skip} labelKey={null} tone="subtle" onClick={end} />
                  </Show>
                  <div class="glim-window-actions">
                    <Show when={props.steps[api().stepIndex]?.action}>
                      {(action) => <Button label={action().label} labelKey={null} tone="subtle" onClick={() => action().onClick()} />}
                    </Show>
                    <Button label={words().back} labelKey={null} glyph={<IconBack />} disabled={!api().hasPrevStep} onClick={() => api().prev()} />
                    <Show
                      when={api().lastStep}
                      fallback={<Button label={words().next} labelKey={null} glyph={<IconForward />} tone="accent" onClick={() => api().next()} />}
                    >
                      <Button label={words().close} labelKey={null} glyph={<IconCheck />} tone="accent" onClick={end} />
                    </Show>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Lift>
      )}
    </Show>
  );
}
