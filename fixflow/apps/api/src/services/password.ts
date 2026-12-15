import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const derive = (password: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) => {
    scrypt(
      password,
      salt,
      64,
      { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (err, key) => (err ? reject(err) : resolve(key)),
    );
  });
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return ["s1", salt, (await derive(password, salt)).toString("hex")].join(":");
}
export async function matches(password: string, hash: string | null) {
  const [version, salt, digest] = (hash ?? "").split(":");
  const candidate = await derive(password, salt || "unregistered");
  return (
    version === "s1" &&
    digest?.length === 128 &&
    timingSafeEqual(candidate, Buffer.from(digest, "hex"))
  );
}
