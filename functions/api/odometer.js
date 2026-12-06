// Reads the odometer for a linked vehicle. The client secret never leaves this function.
const IAM = "https://iam.smartcar.com/oauth2/token";
const API = "https://vehicle.api.smartcar.com/v3";

const json = (o, s = 200) =>
  new Response(JSON.stringify(o), {
    status: s,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

async function token(env) {
  const r = await fetch(IAM, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: env.SMARTCAR_CLIENT_ID,
      client_secret: env.SMARTCAR_CLIENT_SECRET,
    }),
  });
  if (!r.ok) throw new Error("token " + r.status + " " + (await r.text()).slice(0, 200));
  return (await r.json()).access_token;
}

export async function onRequestGet({ env, request }) {
  try {
    if (!env.SMARTCAR_CLIENT_ID || !env.SMARTCAR_CLIENT_SECRET)
      return json({ error: "Smartcar credentials are not set on this site" }, 500);

    const q = new URL(request.url).searchParams;
    const uid = q.get("u");
    if (!uid) return json({ error: "No linked account" }, 400);

    const at = await token(env);
    const auth = { authorization: "Bearer " + at };

    let vid = q.get("v");
    if (!vid) {
      const cr = await fetch(
        API + "/connections?filter[userId]=" + encodeURIComponent(uid),
        { headers: auth }
      );
      if (!cr.ok) return json({ error: "Could not list vehicles (" + cr.status + ")" }, 502);
      const cj = await cr.json();
      const rows = (cj && cj.data) || [];
      if (!rows.length) return json({ error: "No vehicle is linked yet" }, 404);
      vid = rows[0]?.relationships?.vehicle?.data?.id;
      if (!vid) return json({ error: "No vehicle id in the connection" }, 502);
    }

    const or = await fetch(
      API + "/vehicles/" + encodeURIComponent(vid) + "/signals/odometer-traveleddistance",
      { headers: { ...auth, "sc-user-id": uid } }
    );
    if (!or.ok) {
      const body = (await or.text()).slice(0, 300);
      if (or.status === 401 || or.status === 403)
        return json({ error: "The car is no longer linked. Link it again." }, 403);
      return json({ error: "Odometer unavailable (" + or.status + ")", detail: body }, 502);
    }
    // v3 signals are JSON:API: the reading sits in data.attributes.body, with
    // data.attributes.status saying whether the car actually answered.
    const oj = await or.json();
    const attrs = (oj && oj.data && oj.data.attributes) || {};
    const st = attrs.status || {};
    const body = attrs.body || oj.body || oj || {};
    const raw = body.value == null || body.value === "" ? NaN : Number(body.value);
    if (!isFinite(raw)) {
      const why = st.value && st.value !== "SUCCESS"
        ? "The car didn’t report its odometer (" + String(st.value).toLowerCase().replace(/_/g, " ") + ")"
        : "Odometer came back empty";
      return json({ error: why, status: st.value || null }, 502);
    }
    const unit = String(body.unit || "").toLowerCase();
    const miles = unit === "mi" || unit === "mile" || unit === "miles" ? raw : raw * 0.621371;

    return json({ miles: Math.round(miles), vehicleId: vid, unit: unit || "km" });
  } catch (e) {
    return json({ error: String((e && e.message) || e).slice(0, 200) }, 500);
  }
}
