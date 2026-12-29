// The type definitions are older than this function, and so are some versions of Node.
const { threadCpuUsage } = process as unknown as { threadCpuUsage?: () => NodeJS.CpuUsage };

/** Milliseconds of work by this thread alone. The clock on the wall would blame a scene for whatever else the computer is doing. */
export function ownTime(): number {
  if (!threadCpuUsage) return performance.now();
  const { user, system } = threadCpuUsage.call(process);
  return (user + system) / 1000;
}
