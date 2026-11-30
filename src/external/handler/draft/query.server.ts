import { draftRepository } from '@/external/repository/draft';
import { DRAFT_LIMIT } from '@/external/dto/article';

export async function listDraftsHandler({ userId }: { userId: string }) {
  const drafts = await draftRepository.findManyByUserId(userId);
  return {
    drafts,
    isAtLimit: drafts.length >= DRAFT_LIMIT,
  };
}

export async function getDraftForEditHandler({
  draftId,
  userId,
}: {
  draftId: string;
  userId: string;
}) {
  const draft = await draftRepository.findById(draftId);
  if (!draft) return null;
  // 他人の下書き・公開済みの記事は下書き編集画面で開かせない
  if (draft.authorId !== userId || !draft.isDraft) return null;
  return draft;
}
