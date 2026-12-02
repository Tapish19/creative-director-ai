import { after } from "next/server";

export function wakeWorker() {
  if (process.env.VERCEL_ENV !== "production") return;
  const endpoint = process.env.WORKER_HEALTH_URL || "https://creative-director-ai-worker.onrender.com/health";
  after(async () => {
    try {
      const response = await fetch(endpoint, { cache: "no-store", signal: AbortSignal.timeout(20000) });
      if (!response.ok) console.warn("Worker wake returned", response.status);
    } catch {
      console.warn("Worker wake request failed. Queued work is saved.");
    }
  });
}
