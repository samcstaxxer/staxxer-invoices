import { auth } from "@/lib/auth";
import { SuppliersClient } from "./suppliers-client";

export default async function SuppliersPage() {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }

  return <SuppliersClient />;
}

