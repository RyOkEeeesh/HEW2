'use server';

import 'server-only';
import { confirmOrder } from '@/app/actions/_sqlcall/cart';
import { getAuth } from '@/app/actions/user/utilities/authentication';

import { paymentSchema } from './schema';
import { trace } from '@opentelemetry/api';

export async function SetCheckoutCart(params: {
  postName: string;
  postNumber: string;
  phoneNumber: string;
  address: string;
}) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('SetCheckoutCart', async span => {
    try {
      const au = await getAuth(true);
      if (!au) return;

      const parsed = paymentSchema.safeParse(params);
      if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message };
      }

      const t = await confirmOrder({ ...parsed.data, userID: au });
      // console.log(t);
      return t;
    } finally {
      span.end();
    }
  });
}
