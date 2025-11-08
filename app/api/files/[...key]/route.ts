import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/server/db";
import { downloadFromStorage } from "@/server/storage/s3";

type RouteParams = {
  params: {
    key: string[];
  };
};

export async function GET(request: Request, { params }: RouteParams) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const storageKey = decodeURIComponent(params.key.join("/"));

  const upload = await prisma.invoiceUpload.findFirst({
    where: { storageKey },
  });

  if (!upload) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const { buffer, contentType } = await downloadFromStorage(storageKey);

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": upload.mimeType ?? contentType ?? "application/octet-stream",
        "Content-Disposition": `inline; filename="${encodeURIComponent(upload.filename)}"`,
      },
    });
  } catch (error) {
    console.error("Failed to read stored file", error);
    return NextResponse.json({ error: "Failed to read file" }, { status: 500 });
  }
}

