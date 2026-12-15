import { database } from "../src/db/index.js";
import { sample, projects, mock } from "../../../packages/shared/data.js";
import type { Status } from "@prisma/client";
const db = database();
try {
  await db.$transaction(
    async (tx) => {
      const user = await tx.user.upsert({
        where: { id: "sample-user" },
        update: {},
        create: {
          id: "sample-user",
          email: "sample@example.invalid",
          name: "Alex Chen",
        },
      });
      for (const name of projects) {
        const id = "sample-" + name.replace(" ", "-");
        await tx.project.upsert({
          where: { id },
          update: {},
          create: {
            id,
            name,
            origins: ["http://localhost:5174"],
            members: { create: { userId: user.id, role: "Owner" } },
          },
        });
        for (const b of sample().filter((b) => b.project === name)) {
          const key = "sample-" + b.id;
          await tx.bug.upsert({
            where: { id: key },
            update: {},
            create: {
              id: key,
              title: b.title,
              projectId: id,
              reporterId: user.id,
              description: b.description,
              status: b.status.replaceAll(" ", "") as Status,
              severity: b.severity,
              category: b.category,
              createdAt: new Date(b.created),
              resolvedAt: b.resolved ? new Date(b.resolved) : null,
              steps: mock(b).reproductionSteps,
              context: {
                create: {
                  evidence: {
                    path: b.path,
                    browser: b.browser,
                    error: b.error,
                  },
                },
              },
              analysis: { create: { mode: "mock", result: mock(b) } },
              comments: { create: { authorId: user.id, body: b.comments[0] } },
              history: { create: b.history.map((event) => ({ event })) },
            },
          });
        }
      }
    },
    { timeout: 30000 },
  );
} finally {
  await db.$disconnect();
}
