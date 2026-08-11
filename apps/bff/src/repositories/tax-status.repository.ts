import type { FiscalStatus } from "../types/user-profile.types.js";

export interface TaxStatusRepository {
  findByUserId(userId: string): Promise<FiscalStatus>;
}

// Simula la llamada al microservicio fiscal que resuelve el estado
// tributario de un usuario. Reemplazar por un cliente HTTP/Knex real
// conservando esta interfaz.
export class InMemoryTaxStatusRepository implements TaxStatusRepository {
  async findByUserId(userId: string): Promise<FiscalStatus> {
    await new Promise((resolve) => setTimeout(resolve, 30));

    return {
      taxId: `TAX-${userId.toUpperCase()}`,
      status: "compliant",
      lastFiledYear: 2025,
    };
  }
}
