import "server-only";

import type { User } from "@supabase/supabase-js";
import { PermissionError } from "@/lib/api/errors";
import { getRequestSupabase } from "@/lib/auth/session";
import { DEFAULT_ORGANIZATION_NAME } from "@/lib/constants";
import type { UserRole } from "@/lib/types";

type MembershipRow = {
  organization_id: string;
  role: UserRole;
};

export async function bootstrapProfileForUser(user: User) {
  const supabase = getRequestSupabase(
    new Request("http://localhost", {
      headers: {
        authorization: `Bearer ${user.aud}`,
      },
    }),
  );

  await supabase.from("user_profiles").upsert({
    auth_user_id: user.id,
    email: user.email,
    id: user.id,
    role: "owner",
  });

  const organizationId = "org-betkulture-internal";

  await supabase.from("organizations").upsert({
    id: organizationId,
    name: DEFAULT_ORGANIZATION_NAME,
    type: "internal",
  });

  await supabase.from("organization_members").upsert({
    id: `${organizationId}-${user.id}`,
    organization_id: organizationId,
    role: "owner",
    user_id: user.id,
  });

  return organizationId;
}

export async function getUserMemberships(request: Request, userId: string) {
  const supabase = getRequestSupabase(request);
  const { data, error } = await supabase
    .from("organization_members")
    .select("organization_id, role")
    .eq("user_id", userId);

  if (error) {
    throw new PermissionError("Unable to load organization membership.");
  }

  return (data ?? []) as MembershipRow[];
}

export async function requireOrgRole(
  request: Request,
  organizationId: string,
  allowedRoles: UserRole[],
) {
  const authorization = request.headers.get("authorization");

  if (!authorization && process.env.NODE_ENV !== "production") {
    return {
      organizationId,
      role: "owner" as const,
      userId: "local-dev",
    };
  }

  const supabase = getRequestSupabase(request);
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new PermissionError("Authenticated Supabase user is required.");
  }

  const memberships = await getUserMemberships(request, user.id);
  const membership = memberships.find(
    (item) =>
      item.organization_id === organizationId && allowedRoles.includes(item.role),
  );

  if (!membership) {
    throw new PermissionError("Required organization role is missing.");
  }

  return {
    organizationId,
    role: membership.role,
    userId: user.id,
  };
}
