'use server';
import { getDeliveryDetail } from '@/app/actions/_sqlcall/getDeliveryDetail';
import { getAuth } from '@/app/actions/user/utilities/authentication';
import 'server-only';
import { trace } from '@opentelemetry/api';

export async function getDeliveryDetailL(params: { deliveryID: string }) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getDeliveryDetailL', async span => {
    try {
      const p = await params;
      const au = await getAuth(true);
      if (!au) return;

      return getDeliveryDetail({
        deliveryID: p.deliveryID,
        userID: au,
      });
    } finally {
      span.end();
    }
  });
}
