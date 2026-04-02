import pg from "pg";
import { getEnv } from "#config";

const { Pool } = pg;

let pool;

export const getPool = () => {
  if (!pool) {
    const env = getEnv();
    pool = new Pool({
      connectionString: env.databaseUrl,
    });
  }

  return pool;
};

export const query = async (text, params = []) => {
  const activePool = getPool();
  return activePool.query(text, params);
};

export const closeDatabase = async () => {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
};

export const healthcheckDatabase = async () => {
  try {
    await query("SELECT 1");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Unknown database error",
    };
  }
};
