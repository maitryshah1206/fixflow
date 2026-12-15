import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { sample, type Issue } from "../../../packages/shared/data";
export * from "../../../packages/shared/data";
const key = "fixflow.sample.v1";
// Replace this adapter with project-scoped HTTP calls when sessions are available.
export const repository = {
  async list(): Promise<Issue[]> {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : this.save(sample());
  },
  async save(rows: Issue[]) {
    localStorage.setItem(key, JSON.stringify(rows));
    return rows;
  },
};
export function useIssues() {
  const client = useQueryClient();
  const queryKey = ["demo"];
  const query = useQuery({
    queryKey,
    queryFn: () => repository.list(),
    staleTime: Infinity,
  });
  const write = useMutation({
    mutationFn: repository.save,
    onSuccess: (rows) => client.setQueryData(queryKey, rows),
  });
  return {
    rows: query.data,
    save: write.mutate,
    failed: query.isError || write.isError,
  };
}
export function metrics(rows: Issue[]) {
  return [
    rows.length,
    rows.filter((b) => b.status === "Open").length,
    rows.filter((b) => b.status === "Resolved" || b.status === "Closed").length,
    rows.filter((b) => b.severity === "Critical").length,
  ];
}
export function filterIssues(
  rows: Issue[],
  q: string,
  status: string,
  level: string,
) {
  return rows.filter(
    (b) =>
      (!status || b.status === status) &&
      (!level || b.severity === level) &&
      [b.title, b.description, b.id]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
}
