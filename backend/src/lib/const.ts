export const JWT = {
  SECRET: process.env.JWT_SECRET,
  EXPIRED: process.env.JWT_EXPIRES_IN || "24h",
  SALT_ROUND: 10,
};

export const CREDENTIAL = {
  OPERATOR: "Operator",
  ADMIN: "Admin",
  SUPERADMIN: "Superadmin",
} as const;
