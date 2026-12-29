import { rmSync } from "node:fs";
import { mkdir, readFile, readdir, rm, stat, statfs, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

/** Room on the disk in GB. The system also swaps memory to it, so a full disk stops everything on the computer. */
const room = () => statfs(os.homedir()).then((d) => (d.bavail * d.bsize) / 1e9);

/** In a copy made for writing (a git worktree), a finished build is thrown away: it takes most of a gigabyte. */
export async function clearBuild(root) {
  const copy = await stat(path.join(root, "../.git")).then((f) => f.isFile(), () => false);
  if (copy) for (const d of [".next", "out"]) await rm(path.join(root, d), { recursive: true, force: true });
}

/** Several lessons may be written at once, in several copies of the project. Only two of them check at a time, first come, first served, and none while the disk is nearly full. `ahead` is a head start in minutes: the check of the whole site frees a copy for the next lessons. */
export async function takeSlot(ahead = 0) {
  const alive = (pid) => {
    try {
      process.kill(pid, 0);
      return true;
    } catch {
      return false;
    }
  };
  const queue = path.join(os.tmpdir(), "random-walk-queue");
  const ticket = `${String(Date.now() - ahead * 60_000).padStart(15, "0")}-${process.pid}`;
  await mkdir(queue, { recursive: true });
  await writeFile(path.join(queue, ticket), "");
  process.on("exit", () => rmSync(path.join(queue, ticket), { force: true }));
  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit(1));
  const myTurn = async () => {
    for (const other of (await readdir(queue)).sort()) {
      if (other === ticket) return true;
      if (alive(Number(other.split("-")[1]))) return false;
      await rm(path.join(queue, other), { force: true });
    }
    return true;
  };
  for (let waited = 0; ; waited++) {
    if ((await room()) < 5 && waited < 400) {
      if (waited % 40 === 0) console.log(`wait  for room on the disk: ${(await room()).toFixed(1)} GB free, 5 needed`);
      await new Promise((r) => setTimeout(r, 1500));
      continue;
    }
    for (const n of (await myTurn()) ? [1, 2] : []) {
      const slot = path.join(os.tmpdir(), `random-walk-check-${n}`);
      const mine = await mkdir(slot).then(() => true, () => false);
      if (mine) {
        await writeFile(path.join(slot, "pid"), String(process.pid));
        process.on("exit", () => rmSync(slot, { recursive: true, force: true }));
        await rm(path.join(queue, ticket), { force: true });
        return;
      }
      const pid = Number(await readFile(path.join(slot, "pid"), "utf8").catch(() => process.pid));
      if (!alive(pid)) await rm(slot, { recursive: true, force: true });
    }
    if (waited === 0) console.log("wait  for a free slot");
    await new Promise((r) => setTimeout(r, 1500));
  }
}
