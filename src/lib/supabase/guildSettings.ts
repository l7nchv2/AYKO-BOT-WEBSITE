
import { getSupabaseClient } from './client';

export async function getGuildSettings(guildId: string) {
  const supabase = getSupabaseClient();

  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.provider_token;

  if (!token) {
    throw new Error('Discord session expired. Please log in again.');
  }

  const { data, error } = await supabase.functions.invoke(
    'swift-function',
    {
      body: {
        action: 'get',
        guild_id: guildId,
        discord_access_token: token,
      },
    }
  );

  if (error) throw error;
  if (!data?.success) {
    throw new Error(data?.error ?? 'Unable to load server settings.');
  }

  return data.data;
}

export async function saveGuildSettings(
  guildId: string,
  guildName: string,
  settings: Record<string, unknown>
) {
  const supabase = getSupabaseClient();

  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.provider_token;

  if (!token) {
    throw new Error('Discord session expired. Please log in again.');
  }

  const { data, error } = await supabase.functions.invoke(
    'swift-function',
    {
      body: {
        action: 'save',
        guild_id: guildId,
        guild_name: guildName,
        settings,
        discord_access_token: token,
      },
    }
  );

  if (error) throw error;
  if (!data?.success) {
    throw new Error(data?.error ?? 'Unable to save server settings.');
  }

  return data.data;
}
