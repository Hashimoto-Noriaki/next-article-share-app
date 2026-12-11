/**
 * @jest-environment node
 */
import { getUserProfileHandler } from '@/external/handler/user/query.server';

jest.mock('@/external/repository/client', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
  },
}));

import { prisma } from '@/external/repository/client';

const createdAt = new Date('2026-11-01T00:00:00Z');

const baseProfile = {
  id: 'user-a',
  name: 'A',
  image: null,
  createdAt,
  articles: [],
};

describe('getUserProfileHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('DB からメールアドレスを取得しない', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(baseProfile);

    await getUserProfileHandler({ userId: 'user-a' });

    const args = (prisma.user.findUnique as jest.Mock).mock.calls[0][0];
    expect(args.select).not.toHaveProperty('email');
  });

  it('戻り値にメールアドレスが含まれない', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(baseProfile);

    const result = await getUserProfileHandler({ userId: 'user-a' });

    expect(result).not.toBeNull();
    expect(result).not.toHaveProperty('email');
    expect(result?.displayName).toBe('A');
  });

  it('存在しないユーザーは null を返す', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    const result = await getUserProfileHandler({ userId: 'missing' });

    expect(result).toBeNull();
  });
});
