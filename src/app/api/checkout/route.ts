import { NextResponse } from "next/server";
import { z } from "zod";
import { PRODUCTS } from "@/data/products";
import { generateOrderNumber } from "@/lib/utils";
import { createSnapTransaction } from "@/lib/midtrans";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const CheckoutSchema = z.object({
  customer: z.object({
    fullName: z.string().min(2, "Nama lengkap minimal 2 karakter"),
    email: z.string().email("Email tidak valid"),
    phone: z.string().min(8, "Nomor telepon minimal 8 digit"),
    street: z.string().min(5, "Alamat lengkap wajib diisi"),
    city: z.string().min(2, "Kota wajib diisi"),
    province: z.string().min(2, "Provinsi wajib diisi"),
    postalCode: z.string().min(5, "Kode pos minimal 5 digit"),
    notes: z.string().optional(),
  }),
  paymentMethod: z
    .enum(["manual_bank", "manual_ewallet", "qris", "va", "ewallet"])
    .default("manual_bank"),
  items: z
    .array(
      z.object({
        variantId: z.number().int().positive(),
        quantity: z.number().int().positive().max(20),
      })
    )
    .min(1, "Keranjang kosong"),
});

const FREE_SHIPPING_THRESHOLD = 750000;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CheckoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data checkout tidak valid",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { customer, paymentMethod, items } = parsed.data;
    const hasDb = Boolean(process.env.DATABASE_URL);

    // Resolve variants authoritatively from DB (or static fallback when no DB)
    const variantIds = items.map((i) => i.variantId);
    let resolvedItems: {
      variantId: number;
      sku: string;
      name: string;
      price: number;
      quantity: number;
    }[] = [];

    if (hasDb) {
      const dbVariants = await prisma.productVariant.findMany({
        where: { id: { in: variantIds } },
        include: { product: { select: { name: true, published: true } } },
      });

      resolvedItems = items.map((item) => {
        const variant = dbVariants.find((v) => v.id === item.variantId);
        if (!variant || !variant.product.published) {
          throw new Error(`Varian #${item.variantId} tidak ditemukan`);
        }
        if (variant.stock < item.quantity) {
          throw new Error(
            `Stok ${variant.product.name} (${variant.size}) tidak mencukupi`
          );
        }
        return {
          variantId: variant.id,
          sku: variant.sku,
          name: `${variant.product.name} (${variant.color} / ${variant.size})`,
          price: variant.price,
          quantity: item.quantity,
        };
      });
    } else {
      const allVariants = PRODUCTS.flatMap((p) =>
        p.variants.map((v) => ({ ...v, productName: p.name }))
      );

      resolvedItems = items.map((item) => {
        const variant = allVariants.find((v) => v.id === item.variantId);
        if (!variant) {
          throw new Error(`Varian #${item.variantId} tidak ditemukan`);
        }
        if (variant.stock < item.quantity) {
          throw new Error(
            `Stok ${variant.productName} (${variant.size}) tidak mencukupi`
          );
        }
        return {
          variantId: variant.id,
          sku: variant.sku,
          name: `${variant.productName} (${variant.color} / ${variant.size})`,
          price: variant.price,
          quantity: item.quantity,
        };
      });
    }

    const subtotal = resolvedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 25000;
    const total = subtotal + shippingCost;
    const orderNumber = generateOrderNumber();

    // Persist order, order items, payment, and decrement stock in PostgreSQL
    if (hasDb) {
      const session = await auth();
      const sessionUserId = (session?.user as { id?: string } | undefined)?.id;

      await prisma.$transaction(async (tx) => {
        let userId = sessionUserId;

        if (!userId) {
          const user = await tx.user.upsert({
            where: { email: customer.email.trim().toLowerCase() },
            update: { name: customer.fullName },
            create: {
              email: customer.email.trim().toLowerCase(),
              name: customer.fullName,
            },
          });
          userId = user.id;
        }

        const address = await tx.address.create({
          data: {
            userId,
            fullName: customer.fullName,
            phone: customer.phone,
            street: customer.street,
            city: customer.city,
            province: customer.province,
            postalCode: customer.postalCode,
          },
        });

        await tx.order.create({
          data: {
            userId,
            orderNumber,
            addressId: address.id,
            subtotal,
            shipping: shippingCost,
            total,
            notes: customer.notes,
            status: "PENDING",
            items: {
              create: resolvedItems.map((item) => ({
                variantId: item.variantId,
                quantity: item.quantity,
                price: item.price,
              })),
            },
            payment: {
              create: {
                amount: total,
                method: paymentMethod,
                status: "PENDING",
              },
            },
          },
        });

        for (const item of resolvedItems) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { decrement: item.quantity } },
          });
        }
      });
    }

    // Manual payment methods bypass Midtrans Snap
    if (paymentMethod === "manual_bank" || paymentMethod === "manual_ewallet") {
      return NextResponse.json({
        mode: "manual",
        orderNumber,
        paymentMethod,
        subtotal,
        shipping: shippingCost,
        total,
      });
    }

    // Create Midtrans Snap transaction if MIDTRANS_SERVER_KEY is configured
    const snap = await createSnapTransaction({
      orderNumber,
      grossAmount: total,
      paymentMethod,
      customer: {
        firstName: customer.fullName,
        email: customer.email,
        phone: customer.phone,
        address: customer.street,
        city: customer.city,
        postalCode: customer.postalCode,
      },
      items: resolvedItems.map((i) => ({
        id: i.sku,
        name: i.name.slice(0, 50),
        price: i.price,
        quantity: i.quantity,
      })),
      shippingCost,
    });

    if (snap) {
      return NextResponse.json({
        mode: "midtrans",
        orderNumber,
        paymentMethod,
        subtotal,
        shipping: shippingCost,
        total,
        snapToken: snap.token,
        snapUrl: snap.redirect_url,
      });
    }

    return NextResponse.json({
      mode: "demo",
      orderNumber,
      paymentMethod,
      subtotal,
      shipping: shippingCost,
      total,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Terjadi kesalahan saat checkout";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
