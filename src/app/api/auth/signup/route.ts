import bcrypt from 'bcryptjs';
import { SignupSchema } from '@/features/auth/lib/schemas';
import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/shared/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = SignupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', issues: parsed.error.issues },
        { status: 400 },
      );
    }

    const { name, email, password } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: 'Email already in use' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.$transaction(async (tx) => {
      const u = await tx.user.create({
        data: { name, email, passwordHash },
        select: { id: true, name: true, email: true },
      });

      const w = await tx.workspace.create({
        data: { name: '個人用', ownerId: u.id },
      });

      await tx.workspaceMember.create({
        data: { workspaceId: w.id, userId: u.id, role: 'owner' },
      });

      return u;
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
