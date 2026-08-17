import type { ProductRepository } from "../repositories/product.repository.js";
import type { NewProduct, Product } from "../types/product.types.js";

export class ProductService {
  constructor(private readonly productRepository: ProductRepository) {}

  async getAll(): Promise<Product[]> {
    return this.productRepository.findAll();
  }

  async create(product: NewProduct): Promise<Product> {
    return this.productRepository.save(product);
  }
}
