"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export function useAuthGuard(requiredRole = null) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (isPending) return;

    const user = session?.user;
    if (!user) {
      router.replace(`/sign-in?redirect=${encodeURIComponent(pathname || "/")}`);
      return;
    }

    if (user.isBlocked) {
      router.replace("/blocked");
      return;
    }

    if (requiredRole && user.role !== requiredRole) {
      const target =
        user.role === "admin"
          ? "/dashboard/admin"
          : user.role === "operator"
            ? "/dashboard/operator"
            : "/dashboard/patient";
      router.replace(target);
      return;
    }

    setReady(true);
  }, [isPending, session, requiredRole, router, pathname]);

  return { ready: ready && !isPending && Boolean(session?.user), user: session?.user || null };
}
