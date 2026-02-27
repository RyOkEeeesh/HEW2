'use server';

import 'server-only';
import { confirmOrder } from '@/app/actions/_sqlcall/cart';
import { getAuth } from '@/app/actions/user/utilities/authentication';
import { signOut } from '@/auth';
import { paymentSchema } from './schema';

export async function SetCheckoutCart(params: {
  postName: string;
  postNumber: string;
  phoneNumber: string;
  address: string;
}) {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: '/' });
  if (au.error != null) return { success: false, error: 'Authentication failed' };

  const parsed = paymentSchema.safeParse(params);
  if (!parsed.success) {
    // Return first error message or a general error
    return { success: false, error: parsed.error.issues[0].message };
  }

  const t = await confirmOrder({ ...parsed.data, userID: au.data });
  console.log(t);
  return t;
}
