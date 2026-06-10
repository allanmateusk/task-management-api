import { Socket } from 'node:net';

const DEFAULT_TIMEOUT_MS = 60_000;
const DEFAULT_INTERVAL_MS = 2_000;
const DEFAULT_CONNECT_TIMEOUT_MS = 2_000;

async function waitForDatabase(): Promise<void> {
  const host = process.env.DB_HOST ?? 'localhost';
  const port = parseNumber(process.env.DB_PORT, 5432);
  const timeoutMs = parseNumber(
    process.env.DB_WAIT_TIMEOUT_MS,
    DEFAULT_TIMEOUT_MS,
  );
  const intervalMs = parseNumber(
    process.env.DB_WAIT_INTERVAL_MS,
    DEFAULT_INTERVAL_MS,
  );
  const startedAt = Date.now();
  let attempt = 1;

  while (Date.now() - startedAt < timeoutMs) {
    try {
      await connect(host, port);
      console.log(`Database is available at ${host}:${port}`);
      return;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.log(
        `Waiting for database at ${host}:${port} (attempt ${attempt}): ${message}`,
      );
      attempt += 1;
      await sleep(intervalMs);
    }
  }

  throw new Error(`Database did not become available at ${host}:${port}`);
}

function connect(host: string, port: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const socket = new Socket();
    let settled = false;

    const finish = (error?: Error): void => {
      if (settled) {
        return;
      }

      settled = true;
      socket.destroy();

      if (error) {
        reject(error);
        return;
      }

      resolve();
    };

    socket.setTimeout(DEFAULT_CONNECT_TIMEOUT_MS);
    socket.once('connect', () => finish());
    socket.once('timeout', () => {
      finish(new Error('connection timed out'));
    });
    socket.once('error', finish);
    socket.connect(port, host);
  });
}

function parseNumber(value: string | undefined, fallback: number): number {
  if (!value) {
    return fallback;
  }

  const parsed = Number(value);

  return Number.isNaN(parsed) ? fallback : parsed;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

void waitForDatabase().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exit(1);
});
