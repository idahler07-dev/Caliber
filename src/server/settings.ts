import { z } from "zod";
import { prisma } from "@/lib/db";
import { syncApplicationDeadlinesForUser } from "@/server/deadlines";

export function isValidIanaTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export const userSettingsSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  timeZone: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .refine(isValidIanaTimeZone, "Enter a valid IANA time zone (e.g. UTC or America/New_York)."),
});

export type UserSettingsInput = z.infer<typeof userSettingsSchema>;

export async function updateUserSettings(
  userId: string,
  input: UserSettingsInput,
) {
  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      timeZone: input.timeZone,
    },
    select: { id: true, name: true, timeZone: true },
  });

  await syncApplicationDeadlinesForUser(userId);
  return updated;
}
