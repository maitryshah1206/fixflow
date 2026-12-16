import "@fontsource-variable/inter";
import "./style.css";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect, lazy, Suspense } from "react";
import Landing from "./Landing";
import { api, sessionChanged, type Account } from "./remote";
import { useQuery } from "@tanstack/react-query";
const PrivateWorkspace = lazy(() => import("./PrivateWorkspace"));

import { Brand, Button, Theme } from "./ui";
const Workspace = lazy(() => import("./Workspace"));
const schema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(80).optional(),
  email: z.email("Enter a valid email"),
  password: z.string().min(8, "Use at least 8 characters").max(128),
});
function Auth({ signup = false }) {
  const current = useQuery({
    queryKey: ["private", "me"],
    queryFn: () => api<Account>("/auth/me"),
    retry: false,
    gcTime: 0,
  });

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });
  return (
    <main className="auth">
      <div className="panel">
        <div className="row spread">
          <Brand />
          <Theme />
        </div>
        <h2>{signup ? "Create your account" : "Welcome back"}</h2>
        <p>
          {signup
            ? "Create a private workspace for your projects."
            : "Sign in to manage your projects and issues."}
        </p>
        {current.data && (
          <Link className="textlink mb-4" to="/workspace">
            Continue as {current.data.name} →
          </Link>
        )}
        <form
          autoComplete="on"
          noValidate
          onSubmit={handleSubmit(async (data) => {
            try {
              await api(
                signup ? "/auth/register" : "/auth/login",
                "POST",
                data,
              );
              sessionChanged();
              location.replace("/workspace");
            } catch (error) {
              setError("root", {
                message:
                  error instanceof Error ? error.message : "Could not sign in.",
              });
            }
          })}
        >
          {signup && (
            <label>
              Name
              <input
                placeholder="Alex Chen"
                autoComplete="name"
                aria-invalid={!!errors.name}
                aria-describedby="name-error"
                {...register("name")}
              />
              <span role="alert" id="name-error">
                {errors.name?.message}
              </span>
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              autoComplete="username"
              placeholder="alex@example.test"
              aria-invalid={!!errors.email}
              aria-describedby="email-error"
              {...register("email")}
            />
          </label>
          <span role="alert" id="email-error">
            {errors.email?.message}
          </span>
          <label>
            Password
            <input
              type="password"
              autoComplete={signup ? "new-password" : "current-password"}
              placeholder="8+ characters"
              aria-invalid={!!errors.password}
              aria-describedby="password-error"
              {...register("password")}
            />
          </label>
          <span role="alert" id="password-error">
            {errors.password?.message}
          </span>
          <span role="alert">{errors.root?.message}</span>
          <Button disabled={isSubmitting}>
            {isSubmitting ? "Please wait…" : signup ? "Register" : "Log in"}
          </Button>
          <Button variant="outline" asChild>
            <Link to="/app">Skip to demo workspace</Link>
          </Button>
        </form>
        <Link className="textlink" to={signup ? "/login" : "/register"}>
          {signup
            ? "Already registered? Log in"
            : "New to FixFlow? Create an account"}
        </Link>
      </div>
    </main>
  );
}
function Scroll() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const page = pathname.split("/")[1];
    document.title =
      (
        {
          app: "Sample workspace",
          workspace: "Workspace",
          register: "Register",
          login: "Log in",
        } as Record<string, string>
      )[page]?.concat(" · FixFlow") ??
      "FixFlow · Stop chasing bugs. Start fixing them.";
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}
try {
  document.documentElement.classList.toggle(
    "dark",
    localStorage.getItem("theme") === "dark",
  );
} catch {
  /* Use light theme when storage is disabled. */
}
const client = new QueryClient();
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={client}>
    <BrowserRouter>
      <Scroll />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/register" element={<Auth key="register" signup />} />
        <Route
          path="/workspace/:projectId?/*"
          element={
            <Suspense
              fallback={<div className="skeleton">Loading workspace…</div>}
            >
              <PrivateWorkspace />
            </Suspense>
          }
        />
        <Route
          path="/app/*"
          element={
            <Suspense
              fallback={<div className="skeleton">Loading workspace…</div>}
            >
              <Workspace />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  </QueryClientProvider>,
);
