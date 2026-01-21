export const PLAN_LIMITS = {
  FREE: {
    maxProjects: 3,
    rateLimitPerMinute: 100
  },
  PRO: {
    maxProjects: 50,
    rateLimitPerMinute: 1000
  }
} as const;
