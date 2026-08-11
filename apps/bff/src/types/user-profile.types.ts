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
