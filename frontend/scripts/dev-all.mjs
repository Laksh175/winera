import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(__dirname, "..");
const orderDeskDir = path.resolve(frontendDir, "..", "order-desk");

function isPortOpen(port, host = "127.0.0.1") {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(500);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", () => {
      resolve(false);
    });
    socket.connect(port, host);
  });
}

const children = [];

function shutdown(signal = "SIGTERM") {
  for (const child of children) {
    if (!child.killed) {
      child.kill(signal);
    }
  }
}

process.on("SIGINT", () => {
  shutdown("SIGINT");
  process.exit(0);
});
process.on("SIGTERM", () => {
  shutdown("SIGTERM");
  process.exit(0);
});

async function main() {
  const orderDeskRunning = await isPortOpen(3000);
  if (!orderDeskRunning) {
    console.log("[dev-all] Starting winera-order-desk on http://localhost:3000/order-desk ...");
    const orderDesk = spawn("npm", ["run", "dev"], {
      cwd: orderDeskDir,
      stdio: "inherit",
      shell: process.platform === "win32",
    });
    children.push(orderDesk);
    orderDesk.on("exit", (code) => {
      if (code && code !== 0) {
        console.error(`[dev-all] winera-order-desk exited with code ${code}`);
      }
    });
  } else {
    console.log("[dev-all] winera-order-desk is already running on port 3000.");
  }

  console.log("[dev-all] Starting winera frontend (Vite) ...");
  const vite = spawn("npm", ["run", "dev:vite"], {
    cwd: frontendDir,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  children.push(vite);
  vite.on("exit", (code) => {
    shutdown("SIGTERM");
    process.exit(code ?? 0);
  });
}

main();
