import { useRouter } from "@tanstack/react-router";
import { LogOut, UserCog } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { lovable } from "@/integrations/lovable-client";
import { initials } from "@/lib/payments";

import { openAccountPage, startSignIn, startSignOut, startSignUp } from "./auth-actions";

/** Sign in / Create account when signed out; the user's menu with Manage account and Sign out when signed in. */
export function AccountMenu() {
  const router = useRouter();
  const { data: session } = lovable.auth.useSession();
  const refresh = () => router.invalidate();

  if (!session) {
    return (
      <div className="flex shrink-0 items-center gap-1.5">
        <Button size="sm" variant="ghost" onClick={() => startSignIn(refresh)}>Sign in</Button>
        <Button size="sm" variant="outline" className="hidden sm:inline-flex" onClick={() => startSignUp(refresh)}>
          Create account
        </Button>
      </div>
    );
  }

  const { user } = session;
  const displayName = user.name ?? user.email ?? "Your account";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="shrink-0 rounded-full" aria-label="Account menu">
          <Avatar className="size-8">
            {user.image ? <AvatarImage src={user.image} alt="" /> : null}
            <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
              {initials(displayName)}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
          {user.name && user.email ? <p className="truncate text-xs text-muted-foreground">{user.email}</p> : null}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={openAccountPage}><UserCog />Manage account</DropdownMenuItem>
        <DropdownMenuItem onClick={() => startSignOut(refresh)}><LogOut />Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
