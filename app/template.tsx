"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { consumeNavDirection } from "@/lib/nav";

/** Native-Android-style slide transition on every route change. */
export default function Template({ children }: { children: React.ReactNode }) {
  const [direction] = useState(() => consumeNavDirection());
  const reduce = useReducedMotion();
  const from = direction === "back" ? "-18%" : "18%";

  return (
    <motion.div
      className="h-full"
      initial={reduce ? { opacity: 0 } : { x: from, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: "tween", ease: [0.2, 0, 0, 1], duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
}
