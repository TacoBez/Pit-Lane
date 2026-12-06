// Smartcar returns here with ?user_id=... . Hand it back to the app and let it store it.
export function onRequestGet({ request }) {
  const q = new URL(request.url).searchParams;
  const uid = q.get("user_id") || "";
  const origin = new URL(request.url).origin;
  if (!uid) {
    const why = q.get("error_description") || q.get("error") || "no user id returned";
    return Response.redirect(origin + "/?scerr=" + encodeURIComponent(why), 302);
  }
  return Response.redirect(origin + "/?scuid=" + encodeURIComponent(uid), 302);
}
