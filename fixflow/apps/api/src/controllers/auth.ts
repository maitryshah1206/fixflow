import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { database } from "../db/index.js";
import {
  authenticated,
  clear,
  HttpError,
  profile,
  revoke,
  signIn,
} from "../middleware/session.js";
import { matches, hashPassword } from "../services/password.js";
export const email = z.string().trim().toLowerCase().max(254).pipe(z.email());
const credentials = z.strictObject({
  email,
  password: z.string().min(8).max(128),
});
const limit = rateLimit({
  windowMs: 15 * 60000,
  limit: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Try again in 15 minutes." },
});
export const auth = Router();
auth.post("/register", limit, async (req, res) => {
  const { name, email, password } = credentials
    .extend({ name: z.string().trim().min(1).max(80) })
    .parse(req.body);
  const user = await database().user.create({
    data: { name, email, passwordHash: await hashPassword(password) },
    select: profile,
  });
  res.status(201);
  await signIn(req, res, user);
});
auth.post("/login", limit, async (req, res) => {
  const { email, password } = credentials.parse(req.body);
  const user = await database().user.findUnique({
    where: { email },
    select: { ...profile, passwordHash: true },
  });
  if (!(await matches(password, user?.passwordHash ?? null)) || !user)
    throw new HttpError(401, "Incorrect email or password.");
  await signIn(req, res, user);
});
auth.get(
  "/me",
  authenticated(async (_, user) => user),
);
auth.post("/logout", async (req, res) => {
  await revoke(req, database());
  clear(res);
  res.sendStatus(204);
});
