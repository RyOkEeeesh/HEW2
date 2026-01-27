import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import "server-only";
const s3 = new S3Client({
  region: "garage",
  endpoint: process.env.S3_ENDPOINT?.replace(/['"]/g, "")?.includes("://")
    ? process.env.S3_ENDPOINT?.replace(/['"]/g, "")
    : `http://${process.env.S3_ENDPOINT?.replace(/['"]/g, "")}`,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.accessKeyId as string,
    secretAccessKey: process.env.secretAccessKey as string,
  },
});

export async function loadImage(key: string, bucketName: string = "image") {
  console.log(`[loadImage] Bucket: ${bucketName}, Key: ${key}`);
  try {
    const res = await s3.send(
      new GetObjectCommand({
        Bucket: bucketName,
        Key: key,
      }),
    );
    console.log(`[loadImage] Success, ContentLength: ${res.ContentLength}`);
    if (!res.Body) {
      throw new Error("No body");
    }
    return Buffer.from(await res.Body.transformToByteArray());
  } catch (error) {
    console.error(
      `[loadImage] Error fetching ${key} from ${bucketName}:`,
      error,
    );
    throw error;
  }
}
export async function saveImage(
  key: string,
  body: string | Buffer | Uint8Array,
  bucketName: string = "image",
) {
  console.log(`[saveImage] Bucket: ${bucketName}, Key: ${key}`);
  try {
    const res = await s3.send(
      new PutObjectCommand({
        Body: body,
        Bucket: bucketName,
        Key: key,
      }),
    );
  } catch (error) {
    console.error(
      `[saveImage] Error fetching ${key} from ${bucketName}:`,
      error,
    );
    throw error;
  }
}
export async function save3dFile(
  key: string,
  body: string | Buffer | Uint8Array,
  bucketName: string = "3dfile",
) {
  console.log(`[saveImage] Bucket: ${bucketName}, Key: ${key}`);
  try {
    const res = await s3.send(
      new PutObjectCommand({
        Body: body,
        Bucket: bucketName,
        Key: key,
      }),
    );
  } catch (error) {
    console.error(
      `[saveImage] Error fetching ${key} from ${bucketName}:`,
      error,
    );
    throw error;
  }
}
