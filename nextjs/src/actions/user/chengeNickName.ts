import 'server-only';
import { updateNickname } from '@/database/functions';
import { auth } from '@/auth';

export async function chengeNickName({
  userId,
  newNickname,
}: {
  userId: number;
  newNickname: string;
}) {
  try {
    const session = await auth();

    if (!session || !session.user) return null;

    if (!userId || !newNickname) return 'ユーザーIDと新しいニックネームを入力してください';

    // ニックネームのバリデーション
    if (newNickname.length < 3 || newNickname.length > 50)
      'ニックネームは3文字以上50文字以内で入力してください';

    // 特殊文字のチェック(オプション)
    const nicknamePattern = /^[a-zA-Z0-9_\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]+$/;
    if (!nicknamePattern.test(newNickname)) 'ニックネームに使用できない文字が含まれています';

    const updatedUser = await updateNickname({
      userId: userId,
      newNickname: newNickname.trim(),
    });

    if (!updatedUser) {
      return 'ユーザーが見つかりません';
    }

    return undefined;
  } catch (error) {
    console.error('Error updating nickname:', error);

    if (error instanceof Error) {
      if (error.message === 'このニックネームは既に使用されています') {
        return error.message;
      }
    }

    return 'ニックネームの更新に失敗しました';
  }
}
