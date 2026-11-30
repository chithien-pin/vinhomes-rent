import { apiError } from "@/lib/api";
import { requireApiUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  createSignedUrls,
  pickAuthorizedStorageKeys,
} from "@/lib/storage";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    const body = await request.json();
    const paths = Array.isArray(body.paths)
      ? body.paths.filter((p: unknown) => typeof p === "string")
      : [];

    const storedPhotos = await prisma.listingPhoto.findMany({
      where: { listing: { userId: user.id } },
      select: { storagePath: true },
    });
    const urls = await createSignedUrls(
      pickAuthorizedStorageKeys(
        paths,
        storedPhotos.map((p) => p.storagePath)
      )
    );
    return NextResponse.json({ urls });
  } catch (error) {
    return apiError(error, "Không lấy được URL ảnh");
  }
}
