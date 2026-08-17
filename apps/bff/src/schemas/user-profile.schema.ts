export const coreUserSchema = {
  type: "object",
  properties: {
    id: { type: "string" },
    name: { type: "string" },
    email: { type: "string" },
  },
  required: ["id", "name", "email"],
  additionalProperties: false,
} as const;

export const fiscalStatusSchema = {
  type: "object",
  properties: {
    taxId: { type: "string" },
    status: {
      type: "string",
      enum: ["compliant", "pending_review", "action_required"],
    },
    lastFiledYear: { type: "number" },
  },
  required: ["taxId", "status", "lastFiledYear"],
  additionalProperties: false,
} as const;

export const userProfileResponseSchema = {
  type: "object",
  properties: {
    user: coreUserSchema,
    fiscalStatus: fiscalStatusSchema,
  },
  required: ["user", "fiscalStatus"],
  additionalProperties: false,
} as const;
