"use server";

import { headers } from "next/headers";
import { auth } from "~/lib/auth";
import { db } from "~/server/db";

export async function Credits() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return null;

  const user = await db.user.findUniqueOrThrow({
    where: { id: session.user.id },
    select: { credits: true },
  });

  return (
    <div className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs">
      {/* Tiny musical note */}
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-3 w-3 text-primary" aria-hidden="true">
        <path d="M9 3v10.55A4 4 0 1 0 11 17V7h4V3H9Z" />
      </svg>
      <span className="font-semibold text-foreground">{user.credits}</span>
      <span className="text-muted-foreground">credits</span>
    </div>
  );
}
