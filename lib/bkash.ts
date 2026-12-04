import { prisma } from '@/lib/prisma';

export const getBkashCredentials = async () => {
  const settings = await prisma.storeSettings.findFirst();
  return {
    app_key: (settings?.bkashAppKey || process.env.BKASH_APP_KEY || "").replace(/['"]/g, "").trim(),
    app_secret: (settings?.bkashAppSecret || process.env.BKASH_APP_SECRET || "").replace(/['"]/g, "").trim(),
    username: (settings?.bkashUsername || process.env.BKASH_USERNAME || "").replace(/['"]/g, "").trim(),
    password: (settings?.bkashPassword || process.env.BKASH_PASSWORD || "").replace(/['"]/g, "").trim(),
    base_url: (settings?.bkashBaseUrl || process.env.BKASH_BASE_URL || "https://tokenized.sandbox.bka.sh/v1.2.0-beta").replace(/\/$/, ""),
  };
};

export const getBkashToken = async () => {
  const creds = await getBkashCredentials();
  const response = await fetch(`${creds.base_url}/tokenized/checkout/token/grant`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      username: creds.username as string,
      password: creds.password as string,
    },
    body: JSON.stringify({
      app_key: creds.app_key,
      app_secret: creds.app_secret,
    }),
  });
  const data = await response.json();
  return data.id_token;
};

export const createBkashPayment = async (token: string, amount: number, orderId: string) => {
  const creds = await getBkashCredentials();
  const response = await fetch(`${creds.base_url}/tokenized/checkout/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: token,
      'X-APP-Key': creds.app_key as string,
    },
    body: JSON.stringify({
      mode: '0011',
      payerReference: '1',
      callbackURL: `${process.env.NEXT_PUBLIC_BASE_URL}/api/bkash/callback`,
      amount: amount.toFixed(2),
      currency: 'BDT',
      intent: 'sale',
      merchantInvoiceNumber: orderId,
    }),
  });
  return await response.json();
};

export const executeBkashPayment = async (token: string, paymentID: string) => {
  const creds = await getBkashCredentials();
  const response = await fetch(`${creds.base_url}/tokenized/checkout/execute`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: token,
      'X-APP-Key': creds.app_key as string,
    },
    body: JSON.stringify({ paymentID }),
  });
  return await response.json();
};