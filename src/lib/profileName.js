import { base44 } from "@/api/base44Client";

export const FALLBACK_NAME = "A Ticketek member";

/** "Jane Doe" from a UserProfile record — the name saved on the profile page. */
export function profileFullName(profile) {
  if (!profile) return "";
  return `${profile.first_name || ""} ${profile.last_name || ""}`.trim();
}

/** First candidate that is a real name — never an email address. */
export function firstRealName(...candidates) {
  for (const value of candidates) {
    if (typeof value === "string" && value.trim() && !value.includes("@")) {
      return value.trim();
    }
  }
  return "";
}

/** The name saved on the profile page for an email address (empty when not readable). */
export async function resolveProfileName(email) {
  if (!email) return "";
  try {
    const profiles = await base44.entities.UserProfile.filter({ user_email: email });
    return profileFullName(profiles[0]);
  } catch (e) {
    return "";
  }
}

/** Display name for the signed-in user: profile page name first, never their email. */
export async function resolveMyName(user) {
  const me = user || (await base44.auth.me().catch(() => null));
  if (!me?.email) return "";
  const profileName = await resolveProfileName(me.email);
  return firstRealName(profileName, me.display_name, me.full_name);
}

/** Name stored in a share/transfer ticket snapshot. */
export function snapshotName(record, key = "recipient_name") {
  try {
    return JSON.parse(record?.ticket_snapshot || "{}")[key] || "";
  } catch (e) {
    return "";
  }
}