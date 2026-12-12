import { articleRepository } from '@/external/repository/article';

export async function listArticleHandler(userId: string) {
  const { articles, total, perPage } =
    await articleRepository.findPublished(userId);

  const serializedArticles = articles.map((article) => ({
    ...article,
    createdAt: article.createdAt.toISOString(),
    updatedAt: article.updatedAt.toISOString(),
    isLiked: 'likes' in article && article.likes.length > 0,
    authorImage: article.author.image,
  }));

  const totalPages = Math.ceil(total / perPage);

  return { articles: serializedArticles, totalPages };
}

export async function getArticleDetailHandler({
  articleId,
  userId,
}: {
  articleId: string;
  userId: string;
}) {
  const article = await articleRepository.findById({ articleId, userId });
  if (!article) return null;
  // 下書きは作成者本人にしか見せない
  if (article.isDraft && article.author.id !== userId) return null;

  return {
    ...article,
    createdAtLabel: article.createdAt.toLocaleDateString('ja-JP'),
    updatedAtLabel: article.updatedAt.toLocaleDateString('ja-JP'),
    isUpdated: article.updatedAt > article.createdAt,
    isLiked: 'likes' in article && article.likes.length > 0,
    isStocked: 'stocks' in article && article.stocks.length > 0,
    isAuthor: userId === article.author.id,
    isLoggedIn: !!userId,
    comments: article.comments.map((c) => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
    })),
  };
}

export async function getArticleForEditHandler({
  articleId,
  userId,
}: {
  articleId: string;
  userId: string;
}) {
  const article = await articleRepository.findByIdForEdit(articleId);
  if (!article) return null;
  // 他人の記事（公開済み・下書きとも）は編集画面で開かせない。
  // 自分の下書きは記事詳細の「編集」からこの画面に来るので、isDraft では弾かない
  if (article.authorId !== userId) return null;
  return article;
}

export async function searchArticlesHandler({
  query,
  page,
  perPage = 12,
}: {
  query: string;
  page: number;
  perPage?: number;
}) {
  if (!query.trim()) {
    return { articles: [], totalPages: 0, currentPage: page };
  }
  const { articles, total } = await articleRepository.searchPublished({
    query,
    page,
    perPage,
  });
  return {
    articles,
    totalPages: Math.ceil(total / perPage),
    currentPage: page,
  };
}
