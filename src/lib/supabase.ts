import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL || "";
const key = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

export const supabase = createClient(url, key);

export async function getOrCreateProfile(wallet: string) {
  const w = wallet.toLowerCase();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("wallet", w)
    .single();

  if (data) return data;

  // Create new profile
  const { data: created, error } = await supabase
    .from("profiles")
    .insert([{ wallet: w }])
    .select()
    .single();

  if (error && error.code === "23505") {
    // Race condition: already exists
    const { data: existing } = await supabase
      .from("profiles")
      .select("*")
      .eq("wallet", w)
      .single();
    return existing;
  }

  return created;
}

export async function updateUsername(wallet: string, username: string) {
  const w = wallet.toLowerCase();
  const { data, error } = await supabase
    .from("profiles")
    .update({ username, updated_at: new Date().toISOString() })
    .eq("wallet", w)
    .select()
    .single();

  return { data, error };
}

export async function getProfilesByWallets(wallets: string[]) {
  if (wallets.length === 0) return {};
  const lower = wallets.map((w) => w.toLowerCase());
  const { data } = await supabase
    .from("profiles")
    .select("wallet, username")
    .in("wallet", lower);

  const map: Record<string, string> = {};
  if (data) {
    for (const row of data) {
      if (row.username) map[row.wallet] = row.username;
    }
  }
  return map;
}

export async function checkUsernameAvailable(username: string) {
  const { data } = await supabase
    .from("profiles")
    .select("wallet")
    .eq("username", username)
    .single();
  return !data;
}
