"use client"

import type { ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"

type ScrollRevealProps = {
  children: ReactNode
}

export default function ScrollReveal({
  children,
}: ScrollRevealProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 20 }
      }
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.1,
        margin: "0px 0px -40px 0px",
      }}
      transition={{
        duration: 0.95,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  )
}
