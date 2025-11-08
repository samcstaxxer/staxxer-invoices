import { promises as fs } from "fs";
import path from "path";
import { Readable } from "stream";
import { DeleteObjectCommand, GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl as getSignedS3Url } from "@aws-sdk/s3-request-presigner";
import { env } from "@/env";

const BUCKET = env.UPLOAD_S3_BUCKET;
const STORAGE_BASE_URL =
  env.NEXTAUTH_URL ??
  (env.NODE_ENV === "production" ? "https://staxxer-invoices.local" : "http://localhost:3000");
const LOCAL_STORAGE_ROOT = path.resolve(process.cwd(), ".data/uploads");

const s3Client = new S3Client({
  region: env.AWS_REGION ?? "auto",
  endpoint: env.UPLOAD_S3_ENDPOINT,
  forcePathStyle: true,
  credentials: {
    accessKeyId: env.UPLOAD_S3_ACCESS_KEY,
    secretAccessKey: env.UPLOAD_S3_SECRET_KEY,
  },
});

export type UploadParams = {
  key: string;
  contentType: string;
  body: AsyncIterable<Uint8Array> | Buffer | Uint8Array | string;
  metadata?: Record<string, string>;
};

export async function uploadToStorage({
  key,
  body,
  contentType,
  metadata,
}: UploadParams) {
  const payload = await toBuffer(body);

  try {
    const upload = new Upload({
      client: s3Client,
      params: {
        Bucket: BUCKET,
        Key: key,
        Body: payload,
        ContentType: contentType,
        Metadata: metadata,
      },
    });

    await upload.done();
  } catch (error) {
    console.warn(`S3 upload failed for ${key}. Falling back to local storage.`, error);
    await persistLocally(key, payload);
  }

  return {
    key,
    url: getPublicUrl(key),
  };
}

export async function deleteFromStorage(key: string) {
  try {
    await s3Client.send(
      new DeleteObjectCommand({
        Bucket: BUCKET,
        Key: key,
      }),
    );
  } catch (error) {
    console.warn(`S3 delete failed for ${key}, attempting local cleanup.`, error);
    await deleteLocalFile(key);
  }
}

export async function getSignedDownloadUrl(key: string, expiresIn = 60) {
  try {
    const command = new GetObjectCommand({
      Bucket: BUCKET,
      Key: key,
    });

    return getSignedS3Url(s3Client, command, { expiresIn });
  } catch {
    const localUrl = new URL(`/api/files/${encodeURIComponent(key)}`, STORAGE_BASE_URL);
    localUrl.searchParams.set("t", Date.now().toString());
    return localUrl.toString();
  }
}

export async function downloadFromStorage(key: string) {
  try {
    const command = new GetObjectCommand({
      Bucket: BUCKET,
      Key: key,
    });

    const result = await s3Client.send(command);
    const buffer = await streamToBuffer(result.Body);

    return {
      buffer,
      contentType: result.ContentType ?? "application/octet-stream",
    };
  } catch (error) {
    console.warn(`S3 download failed for ${key}, attempting local read.`, error);
    const buffer = await readLocalFile(key);
    return {
      buffer,
      contentType: "application/octet-stream",
    };
  }
}

export function getPublicUrl(key: string) {
  const localUrl = new URL(`/api/files/${encodeURIComponent(key)}`, STORAGE_BASE_URL);
  return localUrl.toString();
}

async function toBuffer(
  body: AsyncIterable<Uint8Array> | Buffer | Uint8Array | string,
): Promise<Buffer> {
  if (Buffer.isBuffer(body)) {
    return body;
  }

  if (body instanceof Uint8Array) {
    return Buffer.from(body);
  }

  if (typeof body === "string") {
    return Buffer.from(body);
  }

  const chunks: Uint8Array[] = [];
  for await (const chunk of body) {
    chunks.push(chunk);
  }

  return Buffer.concat(chunks);
}

async function streamToBuffer(
  stream: GetObjectCommandOutputBodyType | null | undefined,
): Promise<Buffer> {
  if (!stream) return Buffer.alloc(0);

  if (stream instanceof Readable) {
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
    }
    return Buffer.concat(chunks);
  }

  if (stream instanceof Blob) {
    return Buffer.from(await stream.arrayBuffer());
  }

  return Buffer.alloc(0);
}

type GetObjectCommandOutputBodyType =
  | Readable
  | Blob
  | Uint8Array
  | AsyncIterable<Uint8Array>
  | Buffer;

async function persistLocally(key: string, payload: Buffer) {
  const fullPath = path.join(LOCAL_STORAGE_ROOT, key);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, payload);
}

async function readLocalFile(key: string) {
  const fullPath = path.join(LOCAL_STORAGE_ROOT, key);
  return fs.readFile(fullPath);
}

async function deleteLocalFile(key: string) {
  const fullPath = path.join(LOCAL_STORAGE_ROOT, key);
  try {
    await fs.unlink(fullPath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }
  }
}
