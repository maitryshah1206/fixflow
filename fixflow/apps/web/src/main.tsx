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
  useNavigate,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect, lazy, Suspense } from "react";
import Landing from "./Landing";

import { Brand, Button, Theme } from "./ui";
const Workspace = lazy(() => import("./Workspace"));
const schema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(8, "Use at least 8 characters"),
});
function Auth({ signup = false }) {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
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
          Local demo · Use fictional details. This form only checks the format
          and opens sample data. No credentials are sent or saved by FixFlow.
        </p>
        <form
          autoComplete="off"
          noValidate
          onSubmit={handleSubmit(() => navigate("/app"))}
        >
          {signup && (
            <label>
              Name
              <input placeholder="Alex Chen" />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              placeholder="alex@example.test"
              {...register("email")}
            />
          </label>
          <span role="alert">{errors.email?.message}</span>
          <label>
            Password
            <input
              type="password"
              autoComplete="new-password"
              placeholder="8+ characters"
              {...register("password")}
            />
          </label>
          <span role="alert">{errors.password?.message}</span>
          <Button>{signup ? "Register" : "Log in"} · Demo only</Button>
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
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}
document.documentElement.classList.toggle(
  "dark",
  localStorage.getItem("theme") === "dark",
);
const client = new QueryClient();
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={client}>
    <BrowserRouter>
      <Scroll />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/register" element={<Auth signup />} />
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
