import { NextRequest, NextResponse } from "next/server";

function getBackendUrl() {
  return process.env.ZIKUANI_BACKEND_URL || process.env.NEXT_PUBLIC_ZIKUANI_BACKEND_URL || "";
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export async function POST(req: NextRequest) {
  const backendUrl = getBackendUrl();
  if (!backendUrl) {
    return NextResponse.json({ error: "Missing ZIKUANI_BACKEND_URL." }, { status: 500 });
  }

  try {
    const body = await req.json();
    const clientId = requireEnv("CLIENT_ID");
    const resp = await fetch(`${backendUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...body,
        client_id: clientId,
        country: body?.country || process.env.DEFAULT_COUNTRY || "CRI",
      }),
    });
    const data = await resp.json();
    return NextResponse.json(data, { status: resp.status });
  } catch (error) {
    console.error("Error proxying Zikuani login:", error);
    return NextResponse.json({ error: "Failed to reach Zikuani backend." }, { status: 502 });
  }
}
