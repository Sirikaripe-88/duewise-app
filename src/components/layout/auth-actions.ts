import { toast } from "sonner";

import { lovable } from "@/integrations/lovable-client";

export const SIGN_IN_ERROR_PATH = "/sign-in-error";
const LOCALE = "en";

type Refresh = () => Promise<void> | void;

function currentPath(): string {
  const { pathname } = window.location;
  return pathname === SIGN_IN_ERROR_PATH ? "/" : pathname;
}

// Each of these is called straight from a click so the browser allows the sign-in window.
export function startSignIn(refresh: Refresh) {
  void lovable.auth
    .signIn({ callbackURL: currentPath(), errorCallbackURL: SIGN_IN_ERROR_PATH, locale: LOCALE })
    .then(({ error }) => (error ? toast.error("Sign-in did not complete", { description: error.message }) : refresh()));
}

export function startSignUp(refresh: Refresh) {
  void lovable.auth
    .signUp({ callbackURL: currentPath(), errorCallbackURL: SIGN_IN_ERROR_PATH, locale: LOCALE })
    .then(({ error }) => (error ? toast.error("Sign-up did not complete", { description: error.message }) : refresh()));
}

export function startSignOut(refresh: Refresh) {
  void lovable.auth
    .signOut({ callbackURL: "/" })
    .then(({ error }) => (error ? toast.error("Could not sign out", { description: error.message }) : refresh()));
}

export function openAccountPage() {
  const { error } = lovable.auth.openAccount({ locale: LOCALE });
  if (error) toast.error("Could not open your account page", { description: error.message });
}
