import { notFound } from 'next/navigation';
import { auth } from '@/external/auth';
import { getArticleForEditHandler } from '@/external/handler/article/query.server';
import { ArticleEditForm } from '@/features/articles/components/client/ArticleEditForm';

export async function ArticleEditPageTemplate({
  articleId,
}: {
  articleId: string;
}) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) notFound();

  const article = await getArticleForEditHandler({ articleId, userId });
  if (!article) notFound();

  return (
    <ArticleEditForm
      articleId={articleId}
      initialTitle={article.title}
      initialTags={article.tags.join(' ')}
      initialBody={article.content}
    />
  );
}
