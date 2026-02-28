'use server';

import { getAuth } from '@/app/actions/user/utilities/authentication';
import { readDatabase } from '@/app/lib/_sql/sqlConnect';

export async function ManholeInfo(params: { publicID: string }) {
  const p = await params.publicID;
  try {
    const q = await readDatabase.query.products.findFirst({
      where: (t, { eq }) => eq(t.publicID, p),
    });
    return q;
  } catch (err) {
    console.log(err);
    return undefined;
  }
}
export async function isMyManhole(params: { publicID: string }) {
  const au = await getAuth(true);
  if (!au) return;
  const q = params.publicID;
  const ma = await ManholeInfo({ publicID: q });
  // console.log(ma, a);
  if (au == ma?.creatorID) return true;
  return false;
}
