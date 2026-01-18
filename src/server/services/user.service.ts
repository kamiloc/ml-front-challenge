import type { UserData, UserFormData, TokenValidation } from '@shared/types/user.types.js';

// TODO: Replace with actual meli-users API integration
const MOCK_USERS: Record<string, UserData> = {
  'user-001': {
    id: 'user-001',
    fullname: 'Juan Perez',
    email: 'juan.perez@email.com',
    countryId: 'AR',
    address: 'Av. Corrientes 1234, CABA',
    verified: false,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  'user-002': {
    id: 'user-002',
    fullname: 'Maria Silva',
    email: 'maria.silva@email.com',
    countryId: 'BR',
    address: 'Rua Augusta 456, Sao Paulo',
    verified: false,
    createdAt: '2024-01-14T09:00:00Z',
    updatedAt: '2024-01-14T09:00:00Z',
  },
  'user-003': {
    id: 'user-003',
    fullname: 'Carlos Rodriguez',
    email: 'carlos.rodriguez@email.com',
    countryId: 'AR',
    address: 'Av. Santa Fe 789, CABA',
    verified: true,
    createdAt: '2024-01-13T08:00:00Z',
    updatedAt: '2024-01-16T12:00:00Z',
  },
};

const MOCK_TOKENS: Record<string, { userId: string; expiresAt: string }> = {
  'token-123': { userId: 'user-001', expiresAt: '2027-12-31T23:59:59Z' },
  'token-456': { userId: 'user-002', expiresAt: '2027-12-31T23:59:59Z' },
  'token-789': { userId: 'user-003', expiresAt: '2027-12-31T23:59:59Z' },
  'expired-token': { userId: 'user-001', expiresAt: '2023-01-01T00:00:00Z' },
};

export class UserService {

  async getUserById(userId: string): Promise<UserData | null> {
    await this.simulateDelay();
    return MOCK_USERS[userId] ?? null;
  }


  async getUserFormData(userId: string): Promise<UserFormData | null> {
    const user = await this.getUserById(userId);

    if (!user) {
      return null;
    }

    return {
      fullname: user.fullname,
      countryId: user.countryId,
      address: user.address,
    };
  }


  async validateToken(token: string): Promise<TokenValidation> {
    await this.simulateDelay();

    const tokenData = MOCK_TOKENS[token];

    if (!tokenData) {
      return { valid: false };
    }

    const isExpired = new Date(tokenData.expiresAt) < new Date();

    if (isExpired) {
      return { valid: false };
    }

    return {
      valid: true,
      userId: tokenData.userId,
      expiresAt: tokenData.expiresAt,
    };
  }


  async updateUserVerification(
    userId: string,
    data: Omit<UserFormData, 'countryId'> & { countryId: string }
  ): Promise<UserData | null> {
    await this.simulateDelay();

    const user = MOCK_USERS[userId];

    if (!user) {
      return null;
    }

    const updatedUser: UserData = {
      ...user,
      ...data,
      verified: true,
      updatedAt: new Date().toISOString(),
    };

    MOCK_USERS[userId] = updatedUser;

    return updatedUser;
  }

  private async simulateDelay(ms: number = 100): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export const userService = new UserService();
