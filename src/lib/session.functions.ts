import { createServerFn } from "@tanstack/react-start";

/** The signed-in visitor for this request, without the session token, or null when signed out. */
export const getClientSessionFn = createServerFn({ method: "GET" }).handler(async () => {
  const { getRequest, setResponseHeader } = await import("@tanstack/react-start/server");
  const { lovable } = await import("@/integrations/lovable.server");
  setResponseHeader("Cache-Control", "private, no-store");
  const request = getRequest();
  return request ? lovable.auth.getClientSession({ request }) : null;
});
