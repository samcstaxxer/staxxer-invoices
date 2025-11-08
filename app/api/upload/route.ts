import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { auth } from "@/lib/auth";
import { getActiveProvider } from "@/lib/parsers/index";
import { writeAuditLog } from "@/server/audit";
import { prisma } from "@/server/db";
import { uploadToStorage } from "@/server/storage/s3";

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const fileEntries = formData.getAll("files").filter((item): item is File => item instanceof File);

  if (!fileEntries.length) {
    const singleFile = formData.get("file");
    if (singleFile instanceof File) {
      fileEntries.push(singleFile);
    }
  }

  if (!fileEntries.length) {
    return NextResponse.json({ error: "No files provided" }, { status: 400 });
  }

  const activeProvider = await getActiveProvider();

  const createdUploads = [];

  for (const file of fileEntries) {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const extension = file.name.split(".").pop();
    const storageKey = `uploads/${session.user.id}/${Date.now()}-${randomUUID()}${extension ? `.${extension}` : ""}`;

    await uploadToStorage({
      key: storageKey,
      body: buffer,
      contentType: file.type || "application/octet-stream",
      metadata: {
        originalFilename: file.name,
      },
    });

    const upload = await prisma.invoiceUpload.create({
      data: {
        filename: file.name,
        mimeType: file.type || "application/octet-stream",
        sizeBytes: file.size,
        storageKey,
        status: "uploaded",
        provider: activeProvider,
        createdById: session.user.id,
      },
    });

    await writeAuditLog({
      entity: "invoice",
      entityId: upload.id,
      action: "create",
      actorId: session.user.id,
      diff: {
        filename: upload.filename,
        sizeBytes: upload.sizeBytes,
        status: upload.status,
      },
    });

    createdUploads.push({
      id: upload.id,
      status: upload.status,
      filename: upload.filename,
    });
  }

  return NextResponse.json({ uploads: createdUploads });
}

