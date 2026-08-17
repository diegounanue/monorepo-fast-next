import type { NewProduct, Product } from "../types/product.types.js";

export interface ProductRepository {
  findAll(): Promise<Product[]>;
  save(product: NewProduct): Promise<Product>;
}

// Simula la persistencia de productos en memoria.
// Reemplazar por un cliente HTTP/Knex real conservando esta interfaz.
export class InMemoryProductRepository implements ProductRepository {
  private products: Product[] = [
    { id: 1, nombre: "Teclado Mecánico", precio: 80 },
    { id: 2, nombre: "Mouse Inalámbrico", precio: 45 },
  ];

  async findAll(): Promise<Product[]> {
    return this.products;
  }

  async save(product: NewProduct): Promise<Product> {
    const nuevo: Product = { id: this.products.length + 1, ...product };
    this.products.push(nuevo);
    return nuevo;
  }
}
