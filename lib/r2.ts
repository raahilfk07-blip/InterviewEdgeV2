/**
 * Cloudflare R2 CORS configuration (set in Cloudflare Dashboard > R2 > bucket > Settings > CORS):
 *
 * [
 *   {
 *     "AllowedOrigins": ["http://localhost:3000", "https://your-production-domain.com"],
 *     "AllowedMethods": ["PUT", "GET"],
 *     "AllowedHeaders": ["Content-Type"],
 *     "MaxAgeSeconds": 3600
 *   }
 * ]
 */
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const r2 = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT!,
  /** Required for Cloudflare R2 so presigned URLs match path-style access. */
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
})

const BUCKET = process.env.R2_BUCKET_NAME!

/** Presigned URL for uploading — client uploads directly to R2 (5 min window). */
export async function getUploadUrl(key: string, contentType = 'video/webm'): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: contentType,
  })
  return getSignedUrl(r2, command, { expiresIn: 300 })
}

/** Presigned URL for playback (1 hour). */
export async function getDownloadUrl(key: string): Promise<string> {
  const command = new GetObjectCommand({ Bucket: BUCKET, Key: key })
  return getSignedUrl(r2, command, { expiresIn: 3600 })
}

/** Delete a video from R2. */
export async function deleteVideo(key: string): Promise<void> {
  await r2.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }))
}

/** Unique object key for a recording. */
export function generateVideoKey(userId: string, responseId: string): string {
  return `recordings/${userId}/${responseId}.webm`
}
