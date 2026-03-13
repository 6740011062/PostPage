import { prisma } from "@/app/lib/prisma";
import { NextResponse } from "next/server";

// [READ] ดึงข้อมูล Post พร้อมข้อมูลคนเขียน
export async function GET() {
  const posts = await prisma.post.findMany({
    include: { author: true },
    orderBy: { id: "desc" }, // ใหม่ล่าสุดอยู่บน
  });
  return NextResponse.json(posts);
}

// [CREATE] สร้าง Post ใหม่
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const post = await prisma.post.create({
      data: {
        title: body.title,
        content: body.content,
        authorId: body.authorId,
      },
    });
    return NextResponse.json(post);
  } catch (error) {
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 });
  }
}

// [UPDATE] แก้ไข Post
export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const post = await prisma.post.update({
      where: { id: body.id },
      data: {
        title: body.title,
        content: body.content,
        authorId: body.authorId,
      },
    });
    return NextResponse.json(post);
  } catch (error) {
    return NextResponse.json({ error: "Update failed" }, { status: 400 });
  }
}

// [DELETE] ลบ Post
export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    await prisma.post.delete({
      where: { id: body.id },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Delete failed" }, { status: 400 });
  }
}