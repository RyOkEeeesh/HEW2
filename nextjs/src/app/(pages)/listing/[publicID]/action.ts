'use server';

import { getAuth } from '@/app/actions/user/utilities/authentication';
import { readDatabase } from '@/app/lib/_sql/sqlConnect';

export async function ManholeInfo(params: { publicID: string }) {
  const p = await params.publicID;
  const q = await readDatabase.query.products.findFirst({
    where: (t, { eq }) => eq(t.publicID, p),
  });
  return q;
}
export async function isMyManhole(params: { publicID: string }) {
  const a = await getAuth();
  if (!a || !a.data) return;
  const q = params.publicID;
  const ma = await ManholeInfo({ publicID: q });
  // console.log(ma, a);
  if (a.data == ma?.creatorID) return true;
  return false;
}
