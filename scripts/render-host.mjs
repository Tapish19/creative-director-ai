import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const stages = ["text", "image", "voice", "render", "review"];
let stopping = false;
let child;

const server = createServer((req, res) => {
  if (req.method !== "GET" || req.url !== "/health") return res.writeHead(404).end();
  res.writeHead(200, { "Content-Type": "text/plain" }).end("ready");
});
server.listen(Number(process.env.PORT || 10000), "0.0.0.0");
process.on("SIGTERM", () => {
  stopping = true;
  child?.kill("SIGTERM");
  server.close();
});

while (!stopping) {
  for (const stage of stages) {
    if (stopping) break;
    child = spawn(process.execPath, ["--import", "tsx", "workers/" + stage + "-worker.ts", "--once"], { stdio: "inherit" });
    const code = await new Promise(resolve => child.once("exit", resolve));
    if (code && !stopping) console.error(stage + " worker exited with code " + code);
    child = undefined;
  }
  if (!stopping) await sleep(15000);
}
