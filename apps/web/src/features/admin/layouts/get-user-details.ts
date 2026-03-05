import { authClient } from "@/lib/auth-client";

export function useUserDetails() {
  const { data: session } = authClient.useSession();
  return {
    name: session?.user?.name || "Guest",
    email: session?.user?.email || "",
    avatar: "/avatars/shadcn.jpg",
  };
}
