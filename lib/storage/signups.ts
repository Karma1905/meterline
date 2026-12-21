import { getSupabaseAdmin } from "./supabase";
import type { Signup } from "@/lib/validation/signup";

export async function createSignup(signup: Signup): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new Error("Signup storage is unavailable.");
  const { error } = await supabase.from("meterline_signups").insert({
    email: signup.email,
    signup_type: signup.type,
  });
  if (error) throw new Error(error.message);
}
