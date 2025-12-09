import { serve } from "https://deno.land/std@0.170.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

serve(async (req) => {
  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Only POST allowed" }), {
        status: 400,
      });
    }

    const { application_id, task_type, due_at } = await req.json();

    if (!application_id || !task_type || !due_at) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400 }
      );
    }

    const validTypes = ["call", "email", "review"];
    if (!validTypes.includes(task_type)) {
      return new Response(
        JSON.stringify({ error: "Invalid task_type" }),
        { status: 400 }
      );
    }

    const dueDate = new Date(due_at);
    if (isNaN(dueDate.getTime()) || dueDate <= new Date()) {
      return new Response(
        JSON.stringify({ error: "due_at must be a future datetime" }),
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("tasks")
      .insert({
        tenant_id: "public", 
        related_id: application_id,
        type: task_type,
        due_at: due_at,
      })
      .select("id")
      .single();

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
      });
    }
    await supabase.channel("task.created").send({
      type: "broadcast",
      event: "task.created",
      payload: { task_id: data.id },
    });
    return new Response(
      JSON.stringify({
        success: true,
        task_id: data.id,
      }),
      { status: 200 }
    );
  } catch (err:any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
    });
  }
});
