import cors from "@fastify/cors";
import Fastify from "fastify";
import { errorHandlerPlugin } from "./plugins/error-handler.js";
import { productRoute } from "./routes/product.route.js";
import { userProfileRoute } from "./routes/user-profile.route.js";

export async function buildApp() {
  const app = Fastify({
    logger: true,
  });

  await app.register(cors, {
    origin: [
      "http://localhost:3000",
      "http://localhost:3001",
    ],
  });

  await app.register(errorHandlerPlugin);
  await app.register(userProfileRoute);
  await app.register(productRoute);

  return app;
}
