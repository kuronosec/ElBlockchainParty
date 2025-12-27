import { NextRequest, NextResponse } from "next/server";

import { parseJwt } from "@/lib/zikuani/auth";
import { zikuaniConfig } from "@/lib/zikuani/config";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const scope = url.searchParams.get("scope") ?? "zk-passport";

  if (!code) {
    return NextResponse.json({ error: "Missing authorization code." }, { status: 400 });
  }

  try {
    const body = new URLSearchParams({
      code,
      client_id: zikuaniConfig.clientId,
      client_secret: zikuaniConfig.clientSecret,
      redirect_uri: zikuaniConfig.redirectUri,
      scope,
      grant_type: "authorization_code",
    });

    const tokenUrl = `${zikuaniConfig.authServerUrl}/token`;
    const resp = await fetch(tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });

    if (!resp.ok) {
      return NextResponse.json({ error: "Failed to exchange authorization code." }, { status: 502 });
    }

    const { access_token, expires_in, proof } = (await resp.json()) as {
      access_token?: string;
      expires_in?: number;
      proof?: unknown;
    };

    if (!proof || !access_token) {
      return NextResponse.json({ error: "Missing proof or access token." }, { status: 500 });
    }

    const decoded = parseJwt(access_token);
    const userId =
      decoded?.sub ||
      decoded?.user_id ||
      decoded?.id ||
      "user";

    const expiresAt = Date.now() + (Number(expires_in) || 0) * 1000;

    const response = NextResponse.redirect(new URL("/", req.url));
    response.cookies.set("zk-session", JSON.stringify({ userId, expiresAt, accessToken: access_token }), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: Number(expires_in) || 0,
    });

    return response;
  } catch (error) {
    console.error("Error exchanging authorization code:", error);
    return NextResponse.json({ error: "Callback handling failed." }, { status: 500 });
  }
}
