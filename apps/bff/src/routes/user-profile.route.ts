import type { JsonSchemaToTsProvider } from "@fastify/type-provider-json-schema-to-ts";
import type { FastifyInstance } from "fastify";
import { InMemoryCoreUserRepository } from "../repositories/core-user.repository.js";
import { InMemoryTaxStatusRepository } from "../repositories/tax-status.repository.js";
import { errorResponseSchema } from "../schemas/error.schema.js";
import { userProfileResponseSchema } from "../schemas/user-profile.schema.js";
import { UserProfileService } from "../services/user-profile.service.js";

const userProfileService = new UserProfileService(
  new InMemoryCoreUserRepository(),
  new InMemoryTaxStatusRepository(),
);

export async function userProfileRoute(app: FastifyInstance) {
  const typedApp = app.withTypeProvider<JsonSchemaToTsProvider>();

  typedApp.get(
    "/api/user-profile",
    { schema: { response: { 200: userProfileResponseSchema, 401: errorResponseSchema } } },
    async (request, reply) => {
      const authorization = request.headers.authorization;

      if (!authorization) {
        return reply.status(401).send({
          error: "Unauthorized",
          message: "Missing Authorization header",
        });
      }

      const token = authorization.replace(/^Bearer\s+/i, "");
      const profile = await userProfileService.getProfile(token);

      return reply.send(profile);
    },
  );
}
