import { redirect } from "next/navigation";
import { getCurrentUser, hasRole } from "@/lib/authorization";
import { UsersClient } from "./users-client";

export default async function UsersPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  if (!hasRole(currentUser.role, ["ADMIN"])) {
    redirect("/dashboard");
  }

  return <UsersClient />;
}