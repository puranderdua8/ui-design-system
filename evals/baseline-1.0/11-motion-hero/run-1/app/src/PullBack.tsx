import { Button, Heading, Text } from "@puranderdua/ui";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { clamp, distanceKm, drawScene, smooth } from "./scene";

const reducedMotion = "(prefers-reduced-motion: reduce)";

const useReducedMotion = () =>
  useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(reducedMotion);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(reducedMotion).matches,
  );

// `from` and `to` are the scroll progress between which a caption shows.
const captions = [
  {
    from: 0.3,
    to: 0.42,
    still: 0.36,
    title: "36,000 km. The whole planet fits.",
    body: "Weather satellites park about here, keeping pace with the ground below.",
  },
  {
    from: 0.54,
    to: 0.68,
    still: 0.58,
    title: "384,400 km. The Moon’s distance.",
    body: "The farthest anyone has walked from home. Picture not to scale.",
  },
  {
    from: 0.86,
    to: 2,
    still: 1,
    title: "That dot is us.",
    body: "In 1990, Voyager 1 looked back from about 6 billion km and photographed Earth as a speck in a band of sunlight.",
  },
];

/** A canvas that fills its parent and redraws when `progress` or its size changes. */
const Sky = ({ progress }: { progress: number }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const draw = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      const ratio = window.devicePixelRatio || 1;
      const width = Math.round(w * ratio);
      const height = Math.round(h * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const context = canvas.getContext("2d")!;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawScene(context, w, h, progress);
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [progress]);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />;
};

const Welcome = () => (
  <div className="flex flex-col items-center gap-4 px-4 text-center">
    <Text variant="label" className="tracking-[0.3em] uppercase">
      Perihelion Museum of Space
    </Text>
    <Heading variant="display" as="h1" className="text-5xl md:text-7xl">
      How far from home?
    </Heading>
    <Text variant="lead">Scroll to leave Earth.</Text>
    <Button asChild variant="secondary">
      <a href="#exhibits">Skip to the exhibits</a>
    </Button>
  </div>
);

const Caption = ({ title, body }: { title: string; body: string }) => (
  <div className="mx-auto flex max-w-xl flex-col gap-2 px-4 text-center [text-shadow:0_1px_8px_#000]">
    <Heading variant="h2">{title}</Heading>
    <Text>{body}</Text>
  </div>
);

const Pinned = () => {
  const track = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const element = track.current!;
      const { top, height } = element.getBoundingClientRect();
      const stage = element.firstElementChild!.clientHeight;
      setProgress(clamp(-top / (height - stage)));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const welcome = 1 - smooth((progress - 0.02) / 0.08);
  const km = Number(distanceKm(progress).toPrecision(3));

  return (
    <div ref={track} className="h-[550svh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <Sky progress={progress} />
        <div
          className="absolute inset-x-0 top-[12%]"
          style={{
            opacity: welcome,
            visibility: welcome ? "visible" : "hidden",
          }}
        >
          <Welcome />
        </div>
        <div
          aria-hidden
          className="absolute inset-x-0 top-6 text-center tabular-nums"
          style={{ opacity: 1 - welcome }}
        >
          <Text variant="caption">Distance from Earth</Text>
          <Text variant="lead">{km.toLocaleString("en-US")} km</Text>
        </div>
        {captions.map(({ from, to, title, body }) => (
          <div
            key={title}
            className="absolute inset-x-0 bottom-[5%]"
            style={{
              opacity:
                smooth((progress - from) / 0.05) *
                (1 - smooth((progress - to) / 0.05)),
            }}
          >
            <Caption title={title} body={body} />
          </div>
        ))}
      </div>
    </div>
  );
};

/** The same journey as still frames, for visitors who ask for less motion. */
const Stills = () => (
  <>
    <div className="relative h-svh">
      <Sky progress={0} />
      <div className="absolute inset-x-0 top-[12%]">
        <Welcome />
      </div>
    </div>
    {captions.map(({ still, title, body }) => (
      <div key={title} className="relative h-[80svh]">
        <Sky progress={still} />
        <div className="absolute inset-x-0 bottom-[5%]">
          <Caption title={title} body={body} />
        </div>
      </div>
    ))}
  </>
);

export const PullBack = () => (useReducedMotion() ? <Stills /> : <Pinned />);
