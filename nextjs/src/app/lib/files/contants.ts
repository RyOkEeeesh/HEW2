import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import 'server-only'
const s3 = new S3Client({
  region: process.env.ZONE as string,
  endpoint: process.env.S3_ENDPOINT as string, 
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.accessKeyId as string,
    secretAccessKey: process.env.secretAccessKey as string,
  },
});


export async function getMainImage(key: string) {
  console.log(key)
  const  res =await s3.send(
    new GetObjectCommand({
      Bucket: 'image',
      Key: key,
    }))
  if (!res.Body) {
    throw new Error("No body");
  }
  return Buffer.from(await res.Body.transformToByteArray());
}