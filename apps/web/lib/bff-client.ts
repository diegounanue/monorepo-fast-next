export interface CoreUser {
  id: string;
  name: string;
  email: string;
}

export interface FiscalStatus {
  taxId: string;
  status: "compliant" | "pending_review" | "action_required";
  lastFiledYear: number;
}

export interface UserProfileResponse {
  user: CoreUser;
  fiscalStatus: FiscalStatus;
}

export interface Product {
  id: number;
  nombre: string;
  precio: number;
}

export type NewProduct = Omit<Product, "id">;

function getBffUrl(): string {
  return process.env.BFF_URL ?? "http://localhost:4000";
}

export async function getProducts(): Promise<Product[]> {
  const response = await fetch(`${getBffUrl()}/api/products`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`BFF request failed with status ${response.status}`);
  }

  return response.json() as Promise<Product[]>;
}

export async function createProduct(product: NewProduct): Promise<Product> {
  const response = await fetch(`${getBffUrl()}/api/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(product),
  });

  if (!response.ok) {
    throw new Error(`BFF request failed with status ${response.status}`);
  }

  return response.json() as Promise<Product>;
}

export async function getUserProfile(token: string): Promise<UserProfileResponse> {
  const response = await fetch(`${getBffUrl()}/api/user-profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    next: { revalidate: 30 },
  });

  if (!response.ok) {
    throw new Error(`BFF request failed with status ${response.status}`);
  }

  return response.json() as Promise<UserProfileResponse>;
}
