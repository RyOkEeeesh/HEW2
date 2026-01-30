
import { S3Client, ListObjectsV2Command } from '@aws-sdk/client-s3';
import fs from 'fs';
import path from 'path';

// Load .env manually
try {
  const envConfig = fs.readFileSync(path.resolve(__dirname, '../.env'), 'utf-8');
  envConfig.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) {
      process.env[key.trim()] = value.trim();
    }
  });
} catch (e) {
  console.log("Could not load .env file");
}

const s3 = new S3Client({
  region: process.env.ZONE,
  endpoint: process.env.S3_ENDPOINT ? `http://${process.env.S3_ENDPOINT}` : undefined,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.accessKeyId!,
    secretAccessKey: process.env.secretAccessKey!,
  },
});

async function listBucket(bucketName: string) {
    console.log(`\n--- Listing bucket: ${bucketName} ---`);
    try {
        const command = new ListObjectsV2Command({ Bucket: bucketName });
        const response = await s3.send(command);
        if (response.Contents) {
            response.Contents.forEach(c => console.log(` - ${c.Key} (${c.Size} bytes)`));
        } else {
            console.log("Bucket is empty or exists but no contents returned.");
        }
    } catch (e: any) {
        console.log(`Error listing bucket ${bucketName}:`, e.message);
    }
}

async function main() {
    console.log("Checking S3 connection...");
    console.log("Endpoint:", process.env.S3_ENDPOINT);
    
    await listBucket('image');
    await listBucket('default');
}

main();
