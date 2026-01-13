import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function parseJwt(token: string) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = Buffer.from(base64, "base64").toString("utf-8");
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error("Invalid token:", error);
    return null;
  }
}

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
      client_id: requireEnv("CLIENT_ID"),
      client_secret: requireEnv("CLIENT_SECRET"),
      redirect_uri: process.env.REDIRECT_URI ?? "http://localhost:3000/login/zikuani",
      scope,
      grant_type: "authorization_code",
    });

    const authServerUrl = process.env.AUTH_SERVER_URL ?? "https://app.sakundi.io";
    const tokenUrl = `${authServerUrl}/token`;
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
      decoded?.id;

    if (!userId) {
      return NextResponse.json({ error: "Missing user identifier." }, { status: 500 });
    }

    try {
      const admin = createAdminClient();
      const isEmail = typeof userId === "string" && userId.includes("@");
      const { error } = await admin
        .from("users", { schema: "auth" })
        .update({ zk_verified: true })
        .eq(isEmail ? "email" : "id", userId);

      if (error) {
        console.error("Failed to update zk_verified:", error);
        return NextResponse.json({ error: "Failed to update verification status." }, { status: 500 });
      }
    } catch (adminError) {
      console.error("Error updating zk_verified:", adminError);
      return NextResponse.json({ error: "Failed to update verification status." }, { status: 500 });
    }

    return NextResponse.json({
      valid: true,
      userId,
      accessToken: access_token,
      expiresIn: Number(expires_in) || 0,
      proof,
    });
  } catch (error) {
    console.error("Error exchanging authorization code:", error);
    return NextResponse.json({ error: "Callback handling failed." }, { status: 500 });
  }
}
