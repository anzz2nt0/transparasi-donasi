import { pool, db, donationProgramsTable } from "@workspace/db";
import { count } from "drizzle-orm";
import { logger } from "./lib/logger";

async function ensureSchema(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS donation_programs (
      id         SERIAL PRIMARY KEY,
      title      TEXT    NOT NULL,
      description TEXT   NOT NULL,
      category   TEXT    NOT NULL DEFAULT 'Umum',
      target_amount  NUMERIC(18,9) NOT NULL,
      current_amount NUMERIC(18,9) NOT NULL DEFAULT 0,
      image_url  TEXT,
      deadline   TEXT,
      status     TEXT    NOT NULL DEFAULT 'active',
      wallet_address TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS donations (
      id             SERIAL PRIMARY KEY,
      program_id     INTEGER NOT NULL REFERENCES donation_programs(id),
      wallet_address TEXT    NOT NULL,
      amount_sol     NUMERIC(18,9) NOT NULL,
      tx_hash        TEXT    NOT NULL UNIQUE,
      message        TEXT,
      created_at     TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);
}

const SEED_PROGRAMS = [
  {
    title: "Beasiswa Pelajar Berprestasi",
    description:
      "Program beasiswa untuk mendukung pelajar kurang mampu namun berprestasi tinggi agar dapat melanjutkan pendidikan ke jenjang lebih tinggi.",
    category: "Pendidikan",
    targetAmount: "50.000000000",
    imageUrl: null,
    deadline: "2025-12-31",
    status: "active",
    walletAddress: "ComputeBudget111111111111111111111111111111",
  },
  {
    title: "Bantuan Korban Banjir Bandung",
    description:
      "Bantuan darurat untuk korban banjir bandung yang kehilangan tempat tinggal dan membutuhkan kebutuhan pokok segera.",
    category: "Bencana Alam",
    targetAmount: "100.000000000",
    imageUrl: null,
    deadline: "2025-08-31",
    status: "active",
    walletAddress: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
  },
  {
    title: "Klinik Kesehatan Gratis Pedesaan",
    description:
      "Pembangunan klinik kesehatan gratis di daerah terpencil yang kekurangan akses layanan medis dasar.",
    category: "Kesehatan",
    targetAmount: "75.000000000",
    imageUrl: null,
    deadline: "2025-10-31",
    status: "active",
    walletAddress: "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJe1bRS",
  },
  {
    title: "Renovasi Masjid Al-Ikhlas",
    description:
      "Renovasi dan perluasan masjid Al-Ikhlas yang sudah berusia 40 tahun dan membutuhkan perbaikan menyeluruh.",
    category: "Rumah Ibadah",
    targetAmount: "30.000000000",
    imageUrl: null,
    deadline: "2025-06-30",
    status: "completed",
    walletAddress: "BPFLoaderUpgradeab1e11111111111111111111111",
  },
  {
    title: "Modal Usaha UMKM Ibu Rumah Tangga",
    description:
      "Bantuan modal untuk ibu rumah tangga yang ingin memulai usaha kecil guna meningkatkan ekonomi keluarga.",
    category: "UMKM",
    targetAmount: "25.000000000",
    imageUrl: null,
    deadline: "2025-09-30",
    status: "active",
    walletAddress: "SysvarC1ock11111111111111111111111111111111",
  },
  {
    title: "Buku dan Alat Tulis Sekolah Terpencil",
    description:
      "Pengadaan buku pelajaran dan alat tulis untuk sekolah-sekolah di daerah 3T yang kekurangan fasilitas pendidikan.",
    category: "Pendidikan",
    targetAmount: "20.000000000",
    imageUrl: null,
    deadline: "2025-05-31",
    status: "completed",
    walletAddress: "SysvarRent111111111111111111111111111111111",
  },
];

async function seedIfEmpty(): Promise<void> {
  const [row] = await db.select({ total: count() }).from(donationProgramsTable);
  if (row && row.total > 0) {
    logger.info({ total: row.total }, "Database already has programs — skipping seed");
    return;
  }

  logger.info("Seeding initial donation programs…");
  await db.insert(donationProgramsTable).values(SEED_PROGRAMS);
  logger.info({ count: SEED_PROGRAMS.length }, "Seed complete");
}

export async function runStartup(): Promise<void> {
  try {
    logger.info("Running startup: ensuring schema and seed data…");
    await ensureSchema();
    await seedIfEmpty();
    logger.info("Startup complete");
  } catch (err) {
    logger.error({ err }, "Startup failed — continuing anyway");
  }
}
