export function calculateScore(elapsedMs, levelConfig) {
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) {
    throw new RangeError("Elapsed time must be a non-negative number of milliseconds.");
  }
  if (!levelConfig || typeof levelConfig !== "object") {
    throw new TypeError("A level configuration is required to calculate a score.");
  }

  const { timeTarget, passScore } = levelConfig;
  if (!Number.isFinite(timeTarget) || timeTarget <= 0) {
    throw new RangeError("The level time target must be a positive number of seconds.");
  }
  if (!Number.isFinite(passScore) || passScore < 0) {
    throw new RangeError("The level pass score must be a non-negative number.");
  }

  const secondsOverTarget = Math.max(0, elapsedMs / 1000 - timeTarget);
  const score = Math.max(0, 1000 - 10 * secondsOverTarget);

  return { score, passed: score >= passScore };
}
