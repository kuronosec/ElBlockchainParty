import crypto from "crypto";

import { zikuaniConfig } from "./config";

type PassportQueryInput = {
  userId: string;
  country?: string;
  state: string;
};

export function createState() {
  return crypto.randomBytes(16).toString("hex");
}

export function buildPassportQuery({
  userId,
  country,
  state,
}: PassportQueryInput) {
  const nationality = country || zikuaniConfig.defaultCountry;

  const payload = {
    id: userId,
    type: "user",
    attributes: {
      age_lower_bound: 18,
      uniqueness: true,
      nationality,
      nationality_check: true,
      event_id: Math.floor(Math.random() * 100000),
    },
  };

  return {
    grant_type: "code",
    client_id: zikuaniConfig.clientId,
    user_id: userId,
    redirect_uri: zikuaniConfig.redirectUri,
    scope: "zk-passport",
    state,
    nullifier_seed: String(Math.floor(Math.random() * 10000)),
    data: encodeURIComponent(JSON.stringify(payload)),
  };
}

export function parseJwt(token: string) {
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

export function buildPassportUrls(query: Record<string, string>) {
  const qs = new URLSearchParams(query).toString();
  const confirmUrl = `${zikuaniConfig.authServerUrl}/confirm-authorize?${qs}`;
  const checkUrl = `${zikuaniConfig.authServerUrl}/check-validated?user_id=${encodeURIComponent(
    query.user_id ?? "",
  )}&scope=zk-passport`;
  return { confirmUrl, checkUrl, qs };
}
