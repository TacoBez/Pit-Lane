// Sends the owner to Smartcar Connect to link their vehicle.
export function onRequestGet({ env, request }) {
  const appId = env.SMARTCAR_APP_ID;
  if (!appId) return new Response("SMARTCAR_APP_ID is not set", { status: 500 });
  const origin = new URL(request.url).origin;
  const u = new URL("https://connect.smartcar.com/oauth/authorize");
  u.searchParams.set("application_id", appId);
  u.searchParams.set("response_type", "code");
  u.searchParams.set("redirect_uri", origin + "/api/connected");
  u.searchParams.set("scope", "required:read_odometer");
  u.searchParams.set("mode", "live");
  u.searchParams.set("state", crypto.randomUUID());
  return Response.redirect(u.toString(), 302);
}
