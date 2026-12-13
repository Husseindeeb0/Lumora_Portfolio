import type { ReactNode } from 'react'
import { motion } from 'motion/react'

interface RevealProps {
  children: ReactNode
  /** Seconds before it starts (the live site staggers cards by 100 ms). */
  delay?: number
  className?: string
}

/**
 * Fades its content in and moves it up 40 px, once, the first time it scrolls into view. Replaces the live
 * site's AOS and WOW.js scroll animations.
 */
export default function Reveal({ children, delay = 0, className }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}
