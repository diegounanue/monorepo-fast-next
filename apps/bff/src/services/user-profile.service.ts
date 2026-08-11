import type { CoreUserRepository } from "../repositories/core-user.repository.js";
import type { TaxStatusRepository } from "../repositories/tax-status.repository.js";
import type { UserProfileResponse } from "../types/user-profile.types.js";

export class UserProfileService {
  constructor(
    private readonly coreUserRepository: CoreUserRepository,
    private readonly taxStatusRepository: TaxStatusRepository,
  ) {}

  async getProfile(token: string): Promise<UserProfileResponse> {
    const user = await this.coreUserRepository.findByToken(token);
    const fiscalStatus = await this.taxStatusRepository.findByUserId(user.id);

    return { user, fiscalStatus };
  }
}
