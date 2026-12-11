import { auth } from "@/server/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

const ALLOWED_ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "MANAGER",
  "EMPLOYEE",
  "DOCTOR",
  "STAFF",
  "RECEPTIONIST",
];

export default async function AdminRootPage() {
  const reqHeaders = await headers();
  const session = await auth.api.getSession({ headers: reqHeaders });

  if (session?.user) {
    const role = (session.user as { role?: string }).role;
    if (role && ALLOWED_ROLES.includes(role)) {
      redirect("/dashboard");
    }
  }

  redirect("/login");
}
