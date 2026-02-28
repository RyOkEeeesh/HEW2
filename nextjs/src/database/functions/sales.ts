'use server';
import 'server-only';
import { sales } from '@/database/schema';
import { readDatabase } from '@/database/sqlConnect';
import { eq } from 'drizzle-orm';
import { trace } from '@opentelemetry/api';

// export async function createOrder(params: { deliveryID: number }) {}

// export async function getOrderHistory(params: { id: number }) {
//   const tracer = trace.getTracer('next-app');
//   return await tracer.startActiveSpan('getOrderHistory', async span => {
//     try {
//       try {
//         const result = await readDatabase.select().from(sales).where(eq(sales.userID, params.id));

//         return result.length == 0 ? undefined : result;
//       } catch (err) {
//         console.log(err);
//         return null;
//       }
//     } finally {
//       span.end();
//     }
//   });
// }
