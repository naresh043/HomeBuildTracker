import { createElement, type ReactNode } from "react";
import { motion, type Variants } from "motion/react";

export const EASE_SAAS = [0.22, 1, 0.36, 1] as const;

export const pageVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: EASE_SAAS },
  },
};

export const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: EASE_SAAS },
  },
};

export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.02,
    },
  },
};

export const cardItemVariants: Variants = {
  hidden: { opacity: 0, y: 12, scale: 0.99 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.26, ease: EASE_SAAS },
  },
};

export const dialogBackdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.18, ease: "easeOut" } },
  exit: { opacity: 0, transition: { duration: 0.14, ease: "easeIn" } },
};

export const dialogPanelVariants: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.24, ease: EASE_SAAS },
  },
  exit: {
    opacity: 0,
    y: 12,
    scale: 0.985,
    transition: { duration: 0.16, ease: "easeIn" },
  },
};

export function MotionPage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return createElement(
    motion.div,
    {
      variants: pageVariants,
      initial: "hidden",
      animate: "visible",
      className,
    },
    children,
  );
}

export function MotionSection({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return createElement(
    motion.section,
    {
      initial: { opacity: 0, y: 12 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.3, delay, ease: EASE_SAAS },
      className,
    },
    children,
  );
}

export function MotionGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return createElement(
    motion.div,
    {
      variants: staggerContainerVariants,
      initial: "hidden",
      animate: "visible",
      className,
    },
    children,
  );
}

export function MotionCardItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return createElement(
    motion.div,
    {
      variants: cardItemVariants,
      className,
    },
    children,
  );
}
