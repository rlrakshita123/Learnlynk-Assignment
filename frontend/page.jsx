"use client";

import React from "react";
import {
  useQuery,
  useMutation,
  useQueryClient,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { createClient } from "@supabase/supabase-js";

const queryClient = new QueryClient();

//supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function fetchTodayTasks() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date();
  end.setHours(23, 59, 59, 999);

  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .gte("due_at", start.toISOString())
    .lte("due_at", end.toISOString())
    .order("due_at", { ascending: true });

  if (error) throw new Error(error.message);
  return data;
}

export default function Page() {
  return (
    <QueryClientProvider client={queryClient}>
      <TodayTasksPage />
    </QueryClientProvider>
  );
}

function TodayTasksPage() {
  const queryClient = useQueryClient();

  const { data: tasks, isLoading, error } = useQuery({
    queryKey: ["todayTasks"],
    queryFn: fetchTodayTasks,
  });

  const mutation = useMutation({
    mutationFn: async (taskId) => {
      const { error } = await supabase
        .from("tasks")
        .update({ status: "complete" })
        .eq("id", taskId);

      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["todayTasks"]);
    },
  });

  if (isLoading) return <p>Loading tasks...</p>;
  if (error) return <p>Error loading tasks</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Tasks Due Today</h2>

      {!tasks || tasks.length === 0 ? (
        <p>No tasks due today.</p>
      ) : (
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginTop: "20px",
          }}
        >
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ddd", padding: "10px" }}>
                Task Type
              </th>
              <th style={{ borderBottom: "1px solid #ddd", padding: "10px" }}>
                Application ID
              </th>
              <th style={{ borderBottom: "1px solid #ddd", padding: "10px" }}>
                Due At
              </th>
              <th style={{ borderBottom: "1px solid #ddd", padding: "10px" }}>
                Status
              </th>
              <th style={{ borderBottom: "1px solid #ddd", padding: "10px" }}>
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td style={{ borderBottom: "1px solid #eee", padding: "10px" }}>
                  {task.type}
                </td>
                <td style={{ borderBottom: "1px solid #eee", padding: "10px" }}>
                  {task.related_id}
                </td>
                <td style={{ borderBottom: "1px solid #eee", padding: "10px" }}>
                  {new Date(task.due_at).toLocaleString()}
                </td>
                <td style={{ borderBottom: "1px solid #eee", padding: "10px" }}>
                  {task.status}
                </td>
                <td style={{ borderBottom: "1px solid #eee", padding: "10px" }}>
                  <button
                    onClick={() => mutation.mutate(task.id)}
                    disabled={task.status === "complete"}
                    style={{
                      padding: "6px 12px",
                      background:
                        task.status === "complete" ? "#ccc" : "#0070f3",
                      color: "#fff",
                      border: "none",
                      borderRadius: "4px",
                      cursor:
                        task.status === "complete"
                          ? "not-allowed"
                          : "pointer",
                    }}
                  >
                    Mark Complete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
