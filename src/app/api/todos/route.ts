import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const todos = await prisma.todo.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ todos });
  } catch {
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, userId } = body;

    if (!title || !userId) {
      return NextResponse.json(
        { error: "title과 userId는 필수입니다." },
        { status: 400 }
      );
    }

    // userId에 해당하는 유저가 없으면 임시 생성 (인증 추가 전 임시 조치)
    await prisma.user.upsert({
      where: { id: userId },
      update: {},
      create: { id: userId, email: `${userId}@temp.local` },
    });

    const todo = await prisma.todo.create({
      data: { title, userId },
    });

    return NextResponse.json(todo, { status: 201 });
  } catch {
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
