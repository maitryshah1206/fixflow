import { useState } from "react";
import { Link } from "react-router-dom";
import { FolderPlus, Trash2, UserPlus, ExternalLink } from "lucide-react";
import { Button } from "./ui";
import type { Project, Account } from "./remote";
export type Run = (
  path: string,
  method: string,
  data?: unknown,
  redirect?: (id: string) => string,
) => Promise<boolean>;
export function ProjectForm({ run, project }: { run: Run; project?: Project }) {
  return (
    <article>
      <h3 className="row">
        <FolderPlus />
        {project ? "Project details" : "Create a project"}
      </h3>
      <p>
        {project
          ? "Enter one allowed website origin per line. Removing a website blocks new reports immediately."
          : "Start with a name. You can configure allowed websites and invite registered users later."}
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const fields = new FormData(form);
          const origins = String(fields.get("origins") || "")
            .split(/[\n,]/)
            .map((x) => x.trim())
            .filter(Boolean);
          if (
            await run(
              project ? "/projects/" + project.id : "/projects",
              project ? "PATCH" : "POST",
              { name: fields.get("name"), origins },
              project ? undefined : (id) => "/workspace/" + id,
            )
          ) {
            if (!project) form.reset();
          }
        }}
      >
        <label>
          Project name
          <input
            name="name"
            required
            maxLength={100}
            defaultValue={project?.name}
            placeholder="Storefront"
          />
        </label>
        <label>
          Allowed origins (optional)
          <textarea
            name="origins"
            rows={2}
            defaultValue={project?.origins.join("\n")}
            placeholder="https://shop.example.com"
          />
        </label>
        <Button className="justify-self-start">
          {project ? "Save changes" : "Create project"}
        </Button>
      </form>
    </article>
  );
}
export function Projects({
  current,
  projects,
  me,
  run,
}: {
  current: Project;
  projects: Project[];
  me: Account;
  run: Run;
}) {
  const [email, setEmail] = useState("");
  const path = "/projects/" + current.id;
  const owner = current.members.some(
    (m) => m.user.id === me.id && m.role === "Owner",
  );
  return (
    <div className="detail">
      <div>
        {owner ? (
          <ProjectForm project={current} run={run} />
        ) : (
          <article>
            <h3>{current.name}</h3>
            <p>Only owners can change project details and manage members.</p>
          </article>
        )}
        <article>
          <h3>Project members</h3>
          <p>{current.members.length} people with access</p>
          {current.members.map(({ user, role }) => (
            <div key={user.id} className="member row spread">
              <div>
                <b>{user.name}</b> · {role}
                <br />
                <small>{user.email}</small>
              </div>
              {owner && role === "Member" && (
                <Button
                  variant="outline"
                  onClick={() => {
                    if (
                      confirm(
                        "Remove " + user.name + " and unassign their issues?",
                      )
                    )
                      void run(path + "/members/" + user.id, "DELETE");
                  }}
                >
                  Remove
                </Button>
              )}
            </div>
          ))}
          {owner && (
            <form
              className="mt-4"
              onSubmit={async (e) => {
                e.preventDefault();
                if (await run(path + "/members", "POST", { email }))
                  setEmail("");
              }}
            >
              <label>
                Registered email
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="teammate@example.com"
                />
              </label>
              <Button className="justify-self-start">
                <UserPlus />
                Add member
              </Button>
            </form>
          )}
        </article>
        {owner && (
          <article>
            <h3>Delete project</h3>
            <p>This permanently removes its issues, discussion and activity.</p>
            <Button
              className="danger"
              variant="outline"
              onClick={() => {
                if (
                  confirm(
                    "Delete " +
                      current.name +
                      " and all its issues permanently?",
                  )
                )
                  void run(path, "DELETE", undefined, () => "/workspace");
              }}
            >
              <Trash2 />
              Delete project
            </Button>
          </article>
        )}
      </div>
      <div>
        <article>
          <h3>Your projects</h3>
          {projects.map((p) => (
            <Link
              className="member row spread"
              key={p.id}
              to={"/workspace/" + p.id}
            >
              <span>
                {p.name}
                <br />
                <small>{p._count.bugs} issues</small>
              </span>
              <ExternalLink />
            </Link>
          ))}
        </article>
        <ProjectForm run={run} />
      </div>
    </div>
  );
}
