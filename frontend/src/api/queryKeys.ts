export const queryKeys = {
  auth: {
    current: ["auth", "current"] as const,
  },
  devices: {
    all: ["devices"] as const,
  },
  data: {
    all: (samId: string) => ["data", "all", samId] as const,
    filter: (samId: string, filters: Record<string, unknown>) =>
      ["data", "filter", samId, filters] as const,
  },
  users: {
    all: ["users"] as const,
  },
  locations: {
    all: ["locations"] as const,
  },
  schedules: {
    all: ["schedules"] as const,
    active: ["schedules", "active"] as const,
  },
  raspi: {
    config: (samId: string) => ["raspi", "config", samId] as const,
    jsonFiles: (samId: string) => ["raspi", "jsonFiles", samId] as const,
  },
} as const;
