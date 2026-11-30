import { notFound } from 'next/navigation';
import { auth } from '@/external/auth';
import { getDraftForEditHandler } from '@/external/handler/draft/query.server';
import { DraftEditForm } from '@/features/drafts/components/client/DraftEditForm';

export async function DraftEditPageTemplate({ draftId }: { draftId: string }) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) notFound();

  const draft = await getDraftForEditHandler({ draftId, userId });
  if (!draft) notFound();

  return (
    <DraftEditForm
      draftId={draftId}
      initialTitle={draft.title || ''}
      initialTags={draft.tags.join(' ')}
      initialBody={draft.content || ''}
    />
  );
}
