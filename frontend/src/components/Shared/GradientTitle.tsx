import { motion } from 'motion/react'

/**
 * The gold title of the gallery and collection pages ("gallery-title" on the live site): gradient text with a
 * short gold line under it, dropping in from above when the page opens (fadeInDown).
 */
export default function GradientTitle({ children }: { children: string }) {
  return (
    <motion.h1
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, ease: 'easeOut' }}
      className="relative inline-block bg-linear-to-r from-[#b9965a] via-[#d8b56a] to-[#b9965a] bg-clip-text font-playfair text-[calc(1.405rem+1.86vw)] leading-[1.2] font-bold tracking-[1px] text-transparent! after:absolute after:-bottom-2.5 after:left-1/2 after:h-0.75 after:w-15 after:-translate-x-1/2 after:rounded-xs after:bg-[#b9965a] min-[1200px]:text-[2.8rem]"
    >
      {children}
    </motion.h1>
  )
}
