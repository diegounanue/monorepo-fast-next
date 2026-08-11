import type { CoreUser } from "../types/user-profile.types.js";

export interface CoreUserRepository {
  findByToken(token: string): Promise<CoreUser>;
}

// Simula la llamada al microservicio "core" que resuelve el token en un
// usuario. Reemplazar por un cliente HTTP/Knex real conservando esta interfaz.
export class InMemoryCoreUserRepository implements CoreUserRepository {
  async findByToken(token: string): Promise<CoreUser> {
    await new Promise((resolve) => setTimeout(resolve, 20));

    return {
      id: `usr_${hashToken(token)}`,
      name: "Jane Doe",
      email: "jane.doe@example.com",
    };
  }
}

function hashToken(token: string): string {
  let hash = 0;
  for (let i = 0; i < token.length; i++) {
    hash = (hash * 31 + token.charCodeAt(i)) | 0;
  }
  return Math.abs(hash).toString(36);
}
