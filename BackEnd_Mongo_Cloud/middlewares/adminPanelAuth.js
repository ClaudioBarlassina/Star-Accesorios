import crypto from "crypto";

const getSecret = () => process.env.ADMIN_PANEL_SECRET || process.env.ADMIN_PANEL_PASSWORD || "star-admin-secret";

export const signAdminToken = () => {
  const ts = Date.now().toString();
  const sig = crypto.createHmac("sha256", getSecret()).update(ts).digest("hex");
  return `${ts}.${sig}`;
};

export const verifyAdminToken = (token) => {
  if (!token || typeof token !== "string") return false;
  const [ts, sig] = token.split(".");
  if (!ts || !sig) return false;
  const expected = crypto.createHmac("sha256", getSecret()).update(ts).digest("hex");
  if (sig.length !== expected.length) return false;
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  } catch {
    return false;
  }
  const age = Date.now() - Number(ts);
  // 12h
  return age >= 0 && age < 12 * 60 * 60 * 1000;
};
