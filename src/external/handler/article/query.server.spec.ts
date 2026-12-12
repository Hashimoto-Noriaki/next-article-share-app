/**
 * @jest-environment node
 */
import {
  getArticleDetailHandler,
  getArticleForEditHandler,
} from '@/external/handler/article/query.server';

jest.mock('@/external/repository/client', () => ({
  prisma: {
    article: {
      findUnique: jest.fn(),
    },
  },
}));

import { prisma } from '@/external/repository/client';

const createdAt = new Date('2026-11-01T00:00:00Z');

const baseArticle = {
  id: 'article-1',
  title: 'タイトル',
  content: '本文',
  tags: [],
  isDraft: false,
  likeCount: 0,
  authorId: 'user-a',
  createdAt,
  updatedAt: createdAt,
  author: { id: 'user-a', name: 'A' },
  comments: [],
  likes: [],
  stocks: [],
};

describe('getArticleDetailHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('公開済みの記事は他のユーザーも取得できる', async () => {
    (prisma.article.findUnique as jest.Mock).mockResolvedValue(baseArticle);

    const result = await getArticleDetailHandler({
      articleId: 'article-1',
      userId: 'user-b',
    });

    expect(result?.id).toBe('article-1');
  });

  it('自分の下書きは取得できる', async () => {
    (prisma.article.findUnique as jest.Mock).mockResolvedValue({
      ...baseArticle,
      isDraft: true,
    });

    const result = await getArticleDetailHandler({
      articleId: 'article-1',
      userId: 'user-a',
    });

    expect(result?.id).toBe('article-1');
  });

  it('他人の下書きは取得できない', async () => {
    (prisma.article.findUnique as jest.Mock).mockResolvedValue({
      ...baseArticle,
      isDraft: true,
    });

    const result = await getArticleDetailHandler({
      articleId: 'article-1',
      userId: 'user-b',
    });

    expect(result).toBeNull();
  });

  it('未ログインでは下書きを取得できない', async () => {
    (prisma.article.findUnique as jest.Mock).mockResolvedValue({
      ...baseArticle,
      isDraft: true,
    });

    const result = await getArticleDetailHandler({
      articleId: 'article-1',
      userId: '',
    });

    expect(result).toBeNull();
  });
});

describe('getArticleForEditHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('自分の記事は取得できる', async () => {
    (prisma.article.findUnique as jest.Mock).mockResolvedValue(baseArticle);

    const result = await getArticleForEditHandler({
      articleId: 'article-1',
      userId: 'user-a',
    });

    expect(result?.id).toBe('article-1');
  });

  it('自分の下書きは取得できる', async () => {
    (prisma.article.findUnique as jest.Mock).mockResolvedValue({
      ...baseArticle,
      isDraft: true,
    });

    const result = await getArticleForEditHandler({
      articleId: 'article-1',
      userId: 'user-a',
    });

    expect(result?.id).toBe('article-1');
  });

  it('他人の公開済みの記事は取得できない', async () => {
    (prisma.article.findUnique as jest.Mock).mockResolvedValue(baseArticle);

    const result = await getArticleForEditHandler({
      articleId: 'article-1',
      userId: 'user-b',
    });

    expect(result).toBeNull();
  });

  it('他人の下書きは取得できない', async () => {
    (prisma.article.findUnique as jest.Mock).mockResolvedValue({
      ...baseArticle,
      isDraft: true,
    });

    const result = await getArticleForEditHandler({
      articleId: 'article-1',
      userId: 'user-b',
    });

    expect(result).toBeNull();
  });

  it('存在しない記事は取得できない', async () => {
    (prisma.article.findUnique as jest.Mock).mockResolvedValue(null);

    const result = await getArticleForEditHandler({
      articleId: 'missing',
      userId: 'user-a',
    });

    expect(result).toBeNull();
  });
});
