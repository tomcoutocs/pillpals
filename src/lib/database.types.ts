/** Public schema rows as returned by Supabase (Postgres identifiers). */

export type DbUserRow = {
  id: string;
  supabase_auth_id: string | null;
  name: string | null;
  email: string;
  emailVerified: string | null;
  image: string | null;
  passwordHash: string | null;
  createdAt: string;
};

export type DbMedicationRow = {
  id: string;
  userId: string;
  name: string;
  dosage: string;
  schedule: unknown;
  createdAt: string;
};

export type DbDailyLogRow = {
  id: string;
  userId: string;
  medicationId: string;
  date: string;
  taken: boolean;
  takenAt: string | null;
};

export type DbPetRow = {
  userId: string;
  level: number;
  xp: number;
  hunger: number;
  happiness: number;
  health: number;
  lastFedAt: string | null;
  lastProcessedDate: string | null;
  streakFreezes: number;
};

/** In-memory shape used by schedule / streak helpers (matches former Prisma models). */
export type Medication = {
  id: string;
  userId: string;
  name: string;
  dosage: string;
  schedule: unknown;
  createdAt: Date;
};

export type DailyLog = {
  id: string;
  userId: string;
  medicationId: string;
  date: Date;
  taken: boolean;
  takenAt: Date | null;
};

export type Pet = {
  userId: string;
  level: number;
  xp: number;
  hunger: number;
  happiness: number;
  health: number;
  lastFedAt: Date | null;
  lastProcessedDate: Date | null;
  streakFreezes: number;
};
