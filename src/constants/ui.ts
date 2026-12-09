// UI-specific constants and configurations

export const SCROLL_CONFIG = {
  BEHAVIOR: 'smooth' as ScrollBehavior,
  TO_TOP: { top: 0, behavior: 'smooth' as ScrollBehavior },
} as const;

export const BLOG_VIEW = { HELIX: "helix", LIST: "list" } as const;
export type BlogView = (typeof BLOG_VIEW)[keyof typeof BLOG_VIEW];

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export const FOOTER_CONFIG = {
  SCROLL_BEHAVIOR: 'smooth' as ScrollBehavior,
  DEFAULT_HEIGHT: 17,
} as const;