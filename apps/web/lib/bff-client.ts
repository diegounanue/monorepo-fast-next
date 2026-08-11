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

const BFF_URL = process.env.BFF_URL ?? "http://localhost:4000";

export async function getUserProfile(token: string): Promise<UserProfileResponse> {
  const response = await fetch(`${BFF_URL}/api/user-profile`, {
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
