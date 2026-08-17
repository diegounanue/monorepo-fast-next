import type { JsonSchemaToTsProvider } from "@fastify/type-provider-json-schema-to-ts";
import type { FastifyInstance } from "fastify";
import { InMemoryProductRepository } from "../repositories/product.repository.js";
import { newProductSchema, productListSchema, productSchema } from "../schemas/product.schema.js";
import { ProductService } from "../services/product.service.js";

const productService = new ProductService(new InMemoryProductRepository());

export async function productRoute(app: FastifyInstance) {
  const typedApp = app.withTypeProvider<JsonSchemaToTsProvider>();

  typedApp.get(
    "/api/products",
    { schema: { response: { 200: productListSchema } } },
    async (request, reply) => {
      const products = await productService.getAll();
      return reply.send(products);
    },
  );

  typedApp.post(
    "/api/products",
    { schema: { body: newProductSchema, response: { 201: productSchema } } },
    async (request, reply) => {
      const product = await productService.create(request.body);
      return reply.status(201).send(product);
    },
  );
}
