export const loader = async ({ request }) => {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  const errorDesc = url.searchParams.get("error_description");

  if (error) {
    return new Response(
      `Microsoft Auth Error: ${error}\n\n${errorDesc || ""}`,
      { status: 400, headers: { "Content-Type": "text/plain" } }
    );
  }

  if (!code) {
    return new Response("Missing authorization code.", { status: 400 });
  }

  const tenantId = process.env.MS_TENANT_ID;
  const clientId = process.env.MS_CLIENT_ID;
  const clientSecret = process.env.MS_CLIENT_SECRET;

  if (!tenantId || !clientId || !clientSecret) {
    return new Response("Missing MS_TENANT_ID, MS_CLIENT_ID, or MS_CLIENT_SECRET on server.", {
      status: 500,
    });
  }

  const redirectUri = `${url.origin.replace("http://", "https://")}/api/auth/microsoft/callback`;

  const tokenRes = await fetch(
    `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
        scope: "https://graph.microsoft.com/Mail.Send offline_access",
      }),
    }
  );

  const data = await tokenRes.json();
  if (!tokenRes.ok || !data.refresh_token) {
    return new Response(
      `Failed to get refresh_token:\n\n${JSON.stringify(data, null, 2)}`,
      { status: 400, headers: { "Content-Type": "text/plain" } }
    );
  }

  return new Response(
    `SUCCESS! Copy this MS_REFRESH_TOKEN value into Vercel Environment Variables (and .env), then Redeploy:\n\n${data.refresh_token}`,
    { status: 200, headers: { "Content-Type": "text/plain" } }
  );
};
