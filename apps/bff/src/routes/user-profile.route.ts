import type { FastifyInstance } from "fastify";
import { InMemoryCoreUserRepository } from "../repositories/core-user.repository.js";
import { InMemoryTaxStatusRepository } from "../repositories/tax-status.repository.js";
import { UserProfileService } from "../services/user-profile.service.js";

const userProfileService = new UserProfileService(
  new InMemoryCoreUserRepository(),
  new InMemoryTaxStatusRepository(),
);

export async function userProfileRoute(app: FastifyInstance) {
  app.get("/api/user-profile", async (request, reply) => {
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
  });
}
