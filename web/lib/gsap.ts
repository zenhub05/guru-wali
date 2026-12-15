"use client";

import type { RefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

// Register useGSAP plugin once for the application
if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP);
}

const BUTTON_SELECTOR = "button:not(:disabled), a[data-motion='btn']";
const CARD_LINK_SELECTOR = "a[data-motion='card']";

export function useButtonMotion(scopeRef: RefObject<HTMLElement | null>) {
  useGSAP(
    (_ctx, contextSafe) => {
      const root = scopeRef.current;
      if (!root || !contextSafe) return;

      const findEl = (el: EventTarget | null, selector: string): HTMLElement | null => {
        if (!(el instanceof Element)) return null;
        return el.closest(selector) as HTMLElement | null;
      };

      const onOver = contextSafe((e: PointerEvent) => {
        const btn = findEl(e.target, BUTTON_SELECTOR);
        if (btn && !(e.relatedTarget instanceof Node && btn.contains(e.relatedTarget))) {
          gsap.to(btn, { y: -1.5, duration: 0.24, ease: "power3.out", overwrite: "auto" });
          return;
        }
        const card = findEl(e.target, CARD_LINK_SELECTOR);
        if (card && !(e.relatedTarget instanceof Node && card.contains(e.relatedTarget))) {
          gsap.to(card, { y: -2, duration: 0.24, ease: "power3.out", overwrite: "auto" });
        }
      });

      const onOut = contextSafe((e: PointerEvent) => {
        const btn = findEl(e.target, BUTTON_SELECTOR);
        if (btn && !(e.relatedTarget instanceof Node && btn.contains(e.relatedTarget))) {
          gsap.to(btn, {
            scale: 1,
            y: 0,
            duration: 0.26,
            ease: "power3.out",
            overwrite: "auto",
            clearProps: "transform",
          });
          return;
        }
        const card = findEl(e.target, CARD_LINK_SELECTOR);
        if (card && !(e.relatedTarget instanceof Node && card.contains(e.relatedTarget))) {
          gsap.to(card, {
            y: 0,
            duration: 0.26,
            ease: "power3.out",
            overwrite: "auto",
            clearProps: "transform",
          });
        }
      });

      const onDown = contextSafe((e: PointerEvent) => {
        const btn = findEl(e.target, BUTTON_SELECTOR);
        if (!btn) return;
        gsap.to(btn, { scale: 0.98, y: 0.5, duration: 0.1, ease: "power2.out", overwrite: "auto" });
      });

      const onUp = contextSafe((e: PointerEvent) => {
        const btn = findEl(e.target, BUTTON_SELECTOR);
        if (!btn) return;
        gsap.to(btn, {
          scale: 1,
          y: -1.5,
          duration: 0.22,
          ease: "back.out(1.6)",
          overwrite: "auto",
        });
      });

      root.addEventListener("pointerover", onOver, { passive: true });
      root.addEventListener("pointerout", onOut, { passive: true });
      root.addEventListener("pointerdown", onDown, { passive: true });
      root.addEventListener("pointerup", onUp, { passive: true });

      return () => {
        root.removeEventListener("pointerover", onOver);
        root.removeEventListener("pointerout", onOut);
        root.removeEventListener("pointerdown", onDown);
        root.removeEventListener("pointerup", onUp);
      };
    },
    { scope: scopeRef }
  );
}

export { gsap, useGSAP };

