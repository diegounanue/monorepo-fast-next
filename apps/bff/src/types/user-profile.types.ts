import type { FromSchema } from "json-schema-to-ts";
import type {
  coreUserSchema,
  fiscalStatusSchema,
  userProfileResponseSchema,
} from "../schemas/user-profile.schema.js";

export type CoreUser = FromSchema<typeof coreUserSchema>;
export type FiscalStatus = FromSchema<typeof fiscalStatusSchema>;
export type UserProfileResponse = FromSchema<typeof userProfileResponseSchema>;
