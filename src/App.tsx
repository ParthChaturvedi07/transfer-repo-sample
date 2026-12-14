import { Bodies, Body, Composite, Engine } from "matter-js";
import { useEffect, useRef } from "react";

const labels = [
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "Express",
  "PostgreSQL",
  "MongoDB",
  "Tailwind CSS",
  "GSAP",
  "Figma",
  "Framer",
  "JavaScript",
];

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const engine = Engine.create();
    engine.gravity.y = 1;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const chipElements = Array.from(
      container.querySelectorAll<HTMLElement>(".chip"),
    );

    const bodies = chipElements.map((element, index) => {
      const chipWidth = element.clientWidth;
      const chipHeight = element.clientHeight;

      const x = 80 + (index % 4) * 170;
      const y = 40 + Math.floor(index / 4) * 65;

      const body = Bodies.rectangle(x, y, chipWidth, chipHeight, {
        restitution: 0.3,
        friction: 0.5,
        frictionAir: 0.015,
        density: 0.002,
        chamfer: { radius: 20 },
      });

      element.style.left = `${x}px`;
      element.style.top = `${x}px`;

      return { element, body };
    });

    const walls = [
      Bodies.rectangle(width / 2, height, width, 25, {
        isStatic: true,
      }),
      Bodies.rectangle(-25, height / 2, 50, height * 2, {
        isStatic: true,
      }),
      Bodies.rectangle(width + 25, height / 2, 50, height * 2, {
        isStatic: true,
      }),
    ];

    Composite.add(engine.world, [...bodies.map((item) => item.body), ...walls]);

    let draggedBody: Body | null = null;
    let lastPosition = { x: 0, y: 0 };
    let lastTime = 0;

    const getPointerPosition = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();

      return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement;
      const chip = target.closest(".chip") as HTMLElement | null;

      if (!chip) return;

      const item = bodies.find(({ element }) => element === chip);
      if (!item) return;

      draggedBody = item.body;
      Body.setStatic(draggedBody, true);

      lastPosition = getPointerPosition(event);
      lastTime = performance.now();

      chip.style.cursor = "grabbing";
      chip.style.zIndex = "10";
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!draggedBody) return;

      const position = getPointerPosition(event);

      Body.setPosition(draggedBody, position);

      lastPosition = position;
      lastTime = performance.now();
    };

    const onPointerUp = () => {
      if (!draggedBody) return;

      const item = bodies.find(({ body }) => body === draggedBody);

      Body.setStatic(draggedBody, false);

      if (item) {
        item.element.style.cursor = "grab";
        item.element.style.zIndex = "1";
      }

      draggedBody = null;
    };

    container.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    // Physics loop
    let animationId: number;
    let previousTime = performance.now();

    const update = (time: number) => {
      const delta = Math.min(time - previousTime, 32);
      previousTime = time;

      Engine.update(engine, delta);

      bodies.forEach(({ element, body }) => {
        element.style.left = `${body.position.x}px`;
        element.style.top = `${body.position.y}px`;
        element.style.transform = `translate(-50%, -50%) rotate(${body.angle}rad)`;

        if (draggedBody === body) {
          // Keep the dragged body under the pointer.
        }
      });

      animationId = requestAnimationFrame(update);
    };

    animationId = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(animationId);

      container.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);

      Engine.clear(engine);
      Composite.clear(engine.world, false);
    };
  }, []);

  return (
    <section
      className="relative h-130 touch-none overflow-hidden"
      ref={containerRef}
    >
      {labels.map((item, index) => (
        <span
          key={index}
          className="absolute touch-none cursor-grab select-none will-change-transform chip bg-card text-card-foreground rounded-2xl px-6 py-2 whitespace-nowrap"
        >
          {item}
        </span>
      ))}
    </section>
  );
}
