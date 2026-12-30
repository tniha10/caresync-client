"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import Loading from "@/components/Loading";

export default function DashboardRouterPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;
    const user = session?.user;
    if (!user) {
      router.replace("/sign-in?redirect=/dashboard");
      return;
    }
    if (user.isBlocked) {
      router.replace("/blocked");
      return;
    }
    if (user.role === "admin") router.replace("/dashboard/admin");
    else if (user.role === "operator") router.replace("/dashboard/operator");
    else router.replace("/dashboard/patient");
  }, [isPending, session, router]);

  return <Loading text="Opening your dashboard..." />;
}
