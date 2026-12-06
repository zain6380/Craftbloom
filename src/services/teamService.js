import { teamMembers as demoTeamMembers } from "../data/team.js";

const TEAM_IMAGE_BUCKET = "team-images";
const TEAM_COLUMNS =
  "id, slug, name, designation, bio, image_url, image_path, sort_order, is_active, updated_at";
const hasSupabaseValues = Boolean(
  import.meta.env.VITE_SUPABASE_URL?.trim() ||
    import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()
);
const extensionByType = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

async function getSupabaseClient() {
  if (!hasSupabaseValues) {
    return {
      client: null,
      configurationError: null,
    };
  }

  const { supabase, supabaseConfigurationError } = await import("./supabase.js");
  return {
    client: supabase,
    configurationError: supabaseConfigurationError,
  };
}

async function requireAdminClient() {
  const { client, configurationError } = await getSupabaseClient();
  if (!client) {
    throw new Error(
      configurationError ??
        "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY."
    );
  }
  return client;
}

async function removeStoredPhoto(client, path) {
  if (!path) return null;
  const { error } = await client.storage.from(TEAM_IMAGE_BUCKET).remove([path]);
  return error;
}

function mapTeamMember(member) {
  return {
    ...member,
    imageUrl: member.image_url ?? null,
    imagePath: member.image_path ?? null,
    isActive: Boolean(member.is_active),
  };
}

export async function getPublicTeamMembers() {
  const { client, configurationError } = await getSupabaseClient();
  if (!client) {
    if (configurationError) throw new Error(configurationError);
    return demoTeamMembers.map((member) => ({
      ...member,
      imageUrl: null,
      imagePath: null,
      isActive: true,
    }));
  }

  const { data, error } = await client
    .from("team_members")
    .select(TEAM_COLUMNS)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) throw error;

  return data.map(mapTeamMember);
}

export async function getAdminTeamMembers() {
  const client = await requireAdminClient();
  const { data, error } = await client
    .from("team_members")
    .select(TEAM_COLUMNS)
    .order("sort_order", { ascending: true });

  if (error) throw error;

  return data.map(mapTeamMember);
}

export async function updateTeamMemberProfile(member, values) {
  const client = await requireAdminClient();
  const name = values.name.trim();
  const designation = values.designation.trim();
  const bio = values.bio.trim();

  if (!name || !designation) {
    throw new Error("Enter a name and role for this team member.");
  }
  if (name.length > 100 || designation.length > 100 || bio.length > 500) {
    throw new Error("Team names and titles must be under 100 characters; bios under 500.");
  }

  const { data, error } = await client
    .from("team_members")
    .update({ name, designation, bio })
    .eq("id", member.id)
    .select(TEAM_COLUMNS)
    .single();

  if (error) throw error;
  return mapTeamMember(data);
}

export async function updateTeamMemberPhoto(member, file) {
  const client = await requireAdminClient();
  const extension = extensionByType[file.type];

  if (!extension) {
    throw new Error("Choose a JPG, PNG, or WebP team photo.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Team photo must be 5 MB or smaller.");
  }

  const newPath = `team/${member.id}/${crypto.randomUUID()}.${extension}`;
  const { error: uploadError } = await client.storage
    .from(TEAM_IMAGE_BUCKET)
    .upload(newPath, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data: urlData } = client.storage
    .from(TEAM_IMAGE_BUCKET)
    .getPublicUrl(newPath);
  const { data, error } = await client
    .from("team_members")
    .update({
      image_path: newPath,
      image_url: urlData.publicUrl,
    })
    .eq("id", member.id)
    .select(TEAM_COLUMNS)
    .single();

  if (error) {
    const cleanupError = await removeStoredPhoto(client, newPath);
    if (cleanupError) {
      throw new Error(
        `${error.message} The uploaded photo also could not be removed: ${cleanupError.message}`
      );
    }
    throw error;
  }

  const cleanupError = await removeStoredPhoto(client, member.imagePath);
  return {
    member: mapTeamMember(data),
    warning: cleanupError
      ? `Photo saved, but the previous photo could not be removed: ${cleanupError.message}`
      : null,
  };
}

export async function removeTeamMemberPhoto(member) {
  const client = await requireAdminClient();
  const { data, error } = await client
    .from("team_members")
    .update({
      image_path: null,
      image_url: null,
    })
    .eq("id", member.id)
    .select(TEAM_COLUMNS)
    .single();

  if (error) throw error;

  const cleanupError = await removeStoredPhoto(client, member.imagePath);
  return {
    member: mapTeamMember(data),
    warning: cleanupError
      ? `Photo removed from the website, but its stored file could not be deleted: ${cleanupError.message}`
      : null,
  };
}
