"use client";

import gsap from "gsap";
import { useGSAP } from "@gsap/react";

// Register useGSAP plugin once for the application
if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP);
}

export { gsap, useGSAP };

