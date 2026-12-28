export type ManualPaymentMethod = "manual_bank" | "manual_ewallet";
export type MidtransPaymentMethod = "qris" | "va" | "ewallet";
export type PaymentMethod = ManualPaymentMethod | MidtransPaymentMethod;

// Set to false once Midtrans business verification is approved
export const MIDTRANS_MAINTENANCE = true;

// Ganti nomor rekening, e-wallet, dan WhatsApp admin di sini
export const WHATSAPP_ADMIN_NUMBER = "6285774007772";

export const MANUAL_PAYMENT_ACCOUNTS: Record<
  ManualPaymentMethod,
  {
    label: string;
    shortDesc: string;
    provider: string;
    accountNumber: string;
    accountName: string;
  }
> = {
  manual_bank: {
    label: "Transfer Bank",
    shortDesc: "Transfer manual ke rekening bank kami",
    provider: "Bank BCA",
    accountNumber: "1234567890",
    accountName: "STANMORE",
  },
  manual_ewallet: {
    label: "E-Wallet",
    shortDesc: "Transfer manual via DANA, GoPay, OVO, ShopeePay",
    provider: "DANA / GoPay / OVO",
    accountNumber: "081234567890",
    accountName: "STANMORE",
  },
};

export function getPaymentMethodLabel(method: string): string {
  switch (method) {
    case "manual_bank":
      return `Transfer Bank (${MANUAL_PAYMENT_ACCOUNTS.manual_bank.provider})`;
    case "manual_ewallet":
      return `E-Wallet (${MANUAL_PAYMENT_ACCOUNTS.manual_ewallet.provider})`;
    case "qris":
      return "QRIS (Midtrans)";
    case "va":
      return "Virtual Account (Midtrans)";
    case "ewallet":
      return "E-Wallet Otomatis (Midtrans)";
    default:
      return method;
  }
}

export function buildWhatsAppProofUrl(params: {
  orderNumber?: string;
  customerName?: string;
  paymentMethod: ManualPaymentMethod;
  totalFormatted: string;
  itemsSummary?: string;
}): string {
  const account = MANUAL_PAYMENT_ACCOUNTS[params.paymentMethod];
  const lines = [
    "Halo Admin STANMORE, saya ingin mengirimkan bukti pembayaran:",
    ...(params.orderNumber ? [`• No. Order: ${params.orderNumber}`] : []),
    ...(params.customerName ? [`• Nama: ${params.customerName}`] : []),
    `• Metode: ${account.label} (${account.provider})`,
    `• Total: ${params.totalFormatted}`,
    ...(params.itemsSummary ? [`• Produk: ${params.itemsSummary}`] : []),
    "",
    "(Lampirkan foto/screenshot bukti transfer di bawah ini)",
  ];

  return `https://wa.me/${WHATSAPP_ADMIN_NUMBER}?text=${encodeURIComponent(
    lines.join("\n")
  )}`;
}
