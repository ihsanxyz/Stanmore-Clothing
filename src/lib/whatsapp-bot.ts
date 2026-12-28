import { WHATSAPP_ADMIN_NUMBER } from "@/lib/payment-config";
import { formatPrice } from "@/lib/utils";

export function normalizeIndonesianWhatsApp(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  return `62${digits}`;
}

export async function notifyAdminNewCustomOrder(params: {
  orderNumber: string;
  customerName: string;
  whatsapp: string;
  productName: string;
  materialName: string;
  totalQty: number;
  estimatedTotal: number;
}) {
  const message = [
    "🔔 *PESANAN CUSTOM BARU MASUK*",
    `• No. Order: ${params.orderNumber}`,
    `• Pembeli: ${params.customerName}`,
    `• No. WA Pembeli: ${params.whatsapp}`,
    `• Produk: ${params.productName} (${params.materialName})`,
    `• Jumlah: ${params.totalQty} pcs`,
    `• Estimasi Total: ${formatPrice(params.estimatedTotal)}`,
    "",
    "Silakan cek detail di Admin Dashboard (/admin/custom-orders) lalu hubungi pembeli untuk konfirmasi desain & pembayaran.",
  ].join("\n");

  // Option 1: Fonnte API (https://fonnte.com)
  const fonnteToken = process.env.FONNTE_TOKEN;
  if (fonnteToken) {
    try {
      await fetch("https://api.fonnte.com/send", {
        method: "POST",
        headers: {
          Authorization: fonnteToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          target: WHATSAPP_ADMIN_NUMBER,
          message,
        }),
      });
    } catch (err) {
      console.warn("Fonnte WA bot notification failed:", err);
    }
    return;
  }

  // Option 2: Generic webhook URL (Wablas / custom bot)
  const webhookUrl = process.env.WHATSAPP_BOT_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: WHATSAPP_ADMIN_NUMBER,
          message,
          order: params,
        }),
      });
    } catch (err) {
      console.warn("Webhook WA bot notification failed:", err);
    }
  }
}
