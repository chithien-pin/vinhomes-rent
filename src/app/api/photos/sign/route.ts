import { apiError } from "@/lib/api";
import { requireApiUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createSignedUrls } from "@/lib/storage";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    const body = await request.json();
    const paths = Array.isArray(body.paths)
      ? body.paths.filter((p: unknown): p is string => typeof p === "string")
      : [];

    const uniquePaths = [...new Set(paths)];
    if (!uniquePaths.length) {
      return NextResponse.json({ urls: {} });
    }

    const photos = await prisma.listingPhoto.findMany({
      where: {
        storagePath: { in: uniquePaths },
        listing: { userId: user.id },
      },
      select: { storagePath: true },
    });
    const allowed = new Set(photos.map((photo) => photo.storagePath));
    const urls = await createSignedUrls(
      uniquePaths.filter((path) => allowed.has(path))
    );
    return NextResponse.json({ urls });
  } catch (error) {
    return apiError(error, "Không lấy được URL ảnh");
  }
}
