'use server';

import { getAuth } from '@/app/actions/user/utilities/authentication';
import { products } from '@/app/lib/_sql/_schema';
import { writeDatabase } from '@/app/lib/_sql/sqlConnect';
import { save3dFile, saveImage } from '@/app/lib/files/contants';
import { randomUUID } from 'crypto';
import { trace } from '@opentelemetry/api';

export async function UploadFile(params: { image: string; glb: Blob }) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('UploadFile', async span => {
    try {
      const au = await getAuth(true);
      if (!au) return;
      console.log('saveProcess');
      try {
        const t = await writeDatabase
          .insert(products)
          .values({
            name: randomUUID(),
            description: '',
            isShare: false,
            listingDate: new Date().toISOString(),
            creatorID: au,
          })
          .returning();
        if (t.length !== 1) throw 'database input error';
        console.log('updateDB');

        const base64Data = params.image.replace(/^data:image\/\w+;base64,/, '');
        const buffer = Buffer.from(base64Data, 'base64');
        await saveImage(`user/${au}/${t[0].productID}/main.png`, buffer);
        console.log('saveImage');

        const glbBuffer = Buffer.from(await params.glb.arrayBuffer());
        await save3dFile(`user/${au}/${t[0].productID}/3d.glb`, glbBuffer);
        console.log('save3dFile');
        return `/listing/${t[0].publicID}`;
      } catch (err) {
        console.error(err);
      }
    } finally {
      span.end();
    }
  });
}
