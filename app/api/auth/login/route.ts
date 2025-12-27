import { NextRequest, NextResponse } from "next/server";

import { buildPassportQuery, buildPassportUrls, createState } from "@/lib/zikuani/auth";
import { zikuaniConfig } from "@/lib/zikuani/config";

export async function POST(req: NextRequest) {
  try {
    const { user, country } = await req.json();
    const userId = typeof user === "string" ? user.trim() : "";

    if (!userId) {
      return NextResponse.json({ error: "Missing user identifier." }, { status: 400 });
    }

    const state = createState();
    const query = buildPassportQuery({ userId, country, state });
    const authUrl = `${zikuaniConfig.authServerUrl}/authorize?${new URLSearchParams(query).toString()}`;

    const resp = await fetch(authUrl, { headers: { Accept: "application/json" } });
    if (!resp.ok) {
      return NextResponse.json({ error: "Unable to start Zikuani login." }, { status: 502 });
    }

    const data = await resp.json();
    const { confirmUrl, checkUrl } = buildPassportUrls(query);

    if (data?.link) {
      return NextResponse.json({
        verificationLink: data.link,
        confirmUrl,
        checkUrl,
        state,
      });
    }

    if (data?.status === "created") {
      return NextResponse.json({ redirect: confirmUrl, state });
    }

    return NextResponse.json({ error: "Unexpected response from auth server." }, { status: 500 });
  } catch (error) {
    console.error("Error starting Zikuani login:", error);
    return NextResponse.json({ error: "Failed to start login." }, { status: 500 });
  }
}
