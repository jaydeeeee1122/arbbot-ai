export const CONFIG = {
  APP_NAME: 'ArbBot AI',
  VERSION: '1.0.0',
  
  // Feature Flags
  USE_REAL_DATA: false, // Toggle to switch between Gemini Simulation and Real APIs in future
  
  // Business Logic
  MIN_NET_PROFIT: 10,   // £10 minimum profit per item
  DAILY_PROFIT_GOAL: 100, // £100 daily goal
  
  // Subscription Tiers
  TIERS: {
    FREE: 'free',
    PRO: 'pro',
  },
  
  // Usage Limits
  LIMITS: {
    FREE_SCANS_PER_DAY: 5,
    PRO_SCANS_PER_DAY: Infinity,
  },
  
  // Automation Defaults
  AUTOMATION: {
    DEFAULT_INTERVAL_MS: 300000, // 5 minutes
    MAX_RISK_TOLERANCE: 'MEDIUM', // LOW, MEDIUM, HIGH
  }
} as const;

export type Tier = typeof CONFIG.TIERS[keyof typeof CONFIG.TIERS];
