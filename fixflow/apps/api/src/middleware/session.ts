import type { Request, Response, RequestHandler } from "express";
import { parse } from "cookie";
import { createHash, randomBytes } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { database } from "../db/index.js";
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export const profile = { id: true, name: true, email: true } as const;
type Account = { id: string; name: string; email: string };
const production = () => process.env.NODE_ENV === "production";
const cookieName = () => (production() ? "__Host-fixflow" : "ff_local");
const options = () => ({
  httpOnly: true,
  secure: production(),
  sameSite: "lax" as const,
  path: "/",
});
const ttl = 7 * 24 * 3600 * 1000;
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
export function sessionHash(req: Request) {
  const value = parse(req.headers.cookie ?? "")[cookieName()];
  return value && /^[a-f0-9]{64}$/.test(value) ? digest(value) : null;
}
export async function revoke(req: Request, tx: Prisma.TransactionClient) {
  const tokenHash = sessionHash(req);
  if (tokenHash) await tx.session.deleteMany({ where: { tokenHash } });
}
export function clear(res: Response) {
  res.clearCookie(cookieName(), options());
}
export async function signIn(req: Request, res: Response, user: Account) {
  const token = randomBytes(32).toString("hex");
  await database().$transaction(async (tx) => {
    await revoke(req, tx);
    await tx.session.deleteMany({
      where: { userId: user.id, expiresAt: { lte: new Date() } },
    });
    await tx.session.create({
      data: {
        userId: user.id,
        tokenHash: digest(token),
        expiresAt: new Date(Date.now() + ttl),
      },
    });
  });
  res.cookie(cookieName(), token, { ...options(), maxAge: ttl });
  res.json({ id: user.id, name: user.name, email: user.email });
}
export const guard: RequestHandler = (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (!["GET", "HEAD"].includes(req.method)) {
    const origin =
      process.env.WEB_ORIGIN ||
      (!production() ? "http://localhost:5173" : undefined);
    if (!origin || req.get("origin") !== origin || req.get("X-FixFlow") !== "1")
      throw new HttpError(403, "Request origin not allowed.");
  }
  next();
};
type Action<T> = (
  tx: Prisma.TransactionClient,
  user: Account,
  req: Request,
) => Promise<T>;

// Provider calls use two short transactions so network latency never holds a DB connection.
export async function inSession<T>(
  req: Request,
  res: Response,
  action: Action<T>,
) {
  const tokenHash = sessionHash(req);
  if (!tokenHash) throw new HttpError(401, "Please log in.");
  return database().$transaction(
    async (tx) => {
      const session = await tx.session.findUnique({
        where: { tokenHash },
        include: { user: { select: profile } },
      });
      if (!session || session.expiresAt <= new Date()) {
        clear(res);
        throw new HttpError(401, "Please log in again.");
      }
      return action(tx, session.user, req);
    },
    { isolationLevel: "Serializable" },
  );
}
export function authenticated(
  action: Action<unknown>,
  status = 200,
): RequestHandler {
  return async (req, res) => {
    const result = await inSession(req, res, action);
    res.status(status).json(result);
  };
}
