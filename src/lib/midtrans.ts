import crypto from "crypto";

const IS_PRODUCTION = process.env.MIDTRANS_IS_PRODUCTION === "true";

const SNAP_BASE_URL = IS_PRODUCTION
  ? "https://app.midtrans.com/snap/v1/transactions"
  : "https://app.sandbox.midtrans.com/snap/v1/transactions";

export const MIDTRANS_SNAP_SCRIPT = IS_PRODUCTION
  ? "https://app.midtrans.com/snap/snap.js"
  : "https://app.sandbox.midtrans.com/snap/snap.js";

export type PaymentMethodChoice = "qris" | "va" | "ewallet";

const ENABLED_PAYMENTS_MAP: Record<PaymentMethodChoice, string[]> = {
  qris: ["qris"],
  va: ["bca_va", "bni_va", "bri_va", "echannel", "permata_va"],
  ewallet: ["gopay", "shopeepay", "dana", "ovo"],
};

export type SnapTransactionInput = {
  orderNumber: string;
  grossAmount: number;
  paymentMethod?: PaymentMethodChoice;
  customer: {
    firstName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
  };
  items: {
    id: string;
    name: string;
    price: number;
    quantity: number;
  }[];
  shippingCost: number;
};

export async function createSnapTransaction(input: SnapTransactionInput) {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) {
    return null;
  }

  const authHeader = Buffer.from(`${serverKey}:`).toString("base64");

  const itemDetails = [
    ...input.items,
    ...(input.shippingCost > 0
      ? [
          {
            id: "SHIPPING",
            name: "Ongkos Kirim",
            price: input.shippingCost,
            quantity: 1,
          },
        ]
      : []),
  ];

  const response = await fetch(SNAP_BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Basic ${authHeader}`,
    },
    body: JSON.stringify({
      transaction_details: {
        order_id: input.orderNumber,
        gross_amount: input.grossAmount,
      },
      ...(input.paymentMethod
        ? { enabled_payments: ENABLED_PAYMENTS_MAP[input.paymentMethod] }
        : {}),
      item_details: itemDetails,
      customer_details: {
        first_name: input.customer.firstName,
        email: input.customer.email,
        phone: input.customer.phone,
        shipping_address: {
          first_name: input.customer.firstName,
          phone: input.customer.phone,
          address: input.customer.address,
          city: input.customer.city,
          postal_code: input.customer.postalCode,
          country_code: "IDN",
        },
      },
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Midtrans Snap error (${response.status}): ${text}`);
  }

  return (await response.json()) as { token: string; redirect_url: string };
}

export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}): boolean {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) return false;

  const expected = crypto
    .createHash("sha512")
    .update(`${params.orderId}${params.statusCode}${params.grossAmount}${serverKey}`)
    .digest("hex");

  return expected === params.signatureKey;
}
