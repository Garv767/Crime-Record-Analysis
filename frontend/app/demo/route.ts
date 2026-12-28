import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const CANDIDATES = [
  { file: path.join("demo", "brag.mp4"), type: "video/mp4" },
  { file: "demo.mp4", type: "video/mp4" },
  { file: "demo.webm", type: "video/webm" },
  { file: "demo.gif", type: "image/gif" },
  { file: "demo.webp", type: "image/webp" },
  { file: "demo.png", type: "image/png" },
  { file: "demo.jpg", type: "image/jpeg" },
];

function findDemoAsset() {
  for (const item of CANDIDATES) {
    const fullPath = path.join(process.cwd(), "public", item.file);
    if (fs.existsSync(fullPath)) {
      return { ...item, fullPath, size: fs.statSync(fullPath).size };
    }
  }
  return null;
}

export async function HEAD() {
  const asset = findDemoAsset();
  if (!asset) return new NextResponse(null, { status: 404 });

  return new NextResponse(null, {
    status: 200,
    headers: {
      "Content-Type": asset.type,
      "Content-Length": String(asset.size),
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

export async function GET(req: NextRequest) {
  if (!req.nextUrl.searchParams.has("portfolio")) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  const asset = findDemoAsset();
  if (!asset) return new NextResponse("Demo asset not found", { status: 404 });

  const range = req.headers.get("range");
  if (range && asset.type.startsWith("video/")) {
    const [startStr, endStr] = range.replace(/bytes=/, "").split("-");
    const start = parseInt(startStr, 10) || 0;
    const end = endStr ? Math.min(parseInt(endStr, 10), asset.size - 1) : asset.size - 1;
    const chunkSize = end - start + 1;
    const stream = fs.createReadStream(asset.fullPath, { start, end });

    return new NextResponse(stream as unknown as ReadableStream, {
      status: 206,
      headers: {
        "Content-Range": `bytes ${start}-${end}/${asset.size}`,
        "Accept-Ranges": "bytes",
        "Content-Length": String(chunkSize),
        "Content-Type": asset.type,
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  const buffer = fs.readFileSync(asset.fullPath);
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": asset.type,
      "Content-Length": String(asset.size),
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
