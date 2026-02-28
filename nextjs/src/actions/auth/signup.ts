'use server';
import 'server-only';
import { createUser } from '@/database/functions/user';
import { trace } from '@opentelemetry/api';

export async function signUp(req: {
  email: string;
  password: string;
}): Promise<string | undefined> {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('signUp', async span => {
    try {
      const { email, password } = await req;

      console.log('Received data:', await req);
      console.log('Email:', email);
      console.log('Password:', password);

      if (!email || !password) return 'メールアドレスとパスワードを入力してください';
      try {
        const t = await createUser({ password, email });
        if (!t) return 'ユーザー登録に失敗しました';
        return;
      } catch (error) {
        console.error('Error creating user:', error);
        if (error instanceof Error) {
          console.log(error.message);
          if (
            error.message === 'Email already exists' ||
            error.message === 'Nickname already exists'
          )
            return 'このメールアドレスは既に登録されています';
        }
        // その他のエラー
        return 'ユーザー登録に失敗しました';
      }
    } finally {
      span.end();
    }
  });
}
