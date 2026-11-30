/**
 * @jest-environment node
 */
import { getDraftForEditHandler } from '@/external/handler/draft/query.server';

jest.mock('@/external/repository/client', () => ({
  prisma: {
    article: {
      findUnique: jest.fn(),
    },
  },
}));

import { prisma } from '@/external/repository/client';

const baseDraft = {
  id: 'draft-1',
  title: '下書きタイトル',
  content: '本文',
  tags: [],
  isDraft: true,
  authorId: 'user-a',
};

describe('getDraftForEditHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('自分の下書きは取得できる', async () => {
    (prisma.article.findUnique as jest.Mock).mockResolvedValue(baseDraft);

    const result = await getDraftForEditHandler({
      draftId: 'draft-1',
      userId: 'user-a',
    });

    expect(result).toEqual(baseDraft);
  });

  it('他人の下書きは取得できない', async () => {
    (prisma.article.findUnique as jest.Mock).mockResolvedValue(baseDraft);

    const result = await getDraftForEditHandler({
      draftId: 'draft-1',
      userId: 'user-b',
    });

    expect(result).toBeNull();
  });

  it('公開済みの記事は下書きとして取得できない', async () => {
    (prisma.article.findUnique as jest.Mock).mockResolvedValue({
      ...baseDraft,
      isDraft: false,
    });

    const result = await getDraftForEditHandler({
      draftId: 'draft-1',
      userId: 'user-a',
    });

    expect(result).toBeNull();
  });

  it('存在しない ID は null を返す', async () => {
    (prisma.article.findUnique as jest.Mock).mockResolvedValue(null);

    const result = await getDraftForEditHandler({
      draftId: 'unknown',
      userId: 'user-a',
    });

    expect(result).toBeNull();
  });
});
