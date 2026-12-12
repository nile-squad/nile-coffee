import { createAction } from "@nilejs/nile";
import { Err, Ok, safeTry } from "@nilejs/nile/fp";
import z from "zod";
import { isSandbox } from "@/config";
import { findMenuItem, milks, sizes, sweetness, unitPrice } from "../modules/menu";
import { nylonpay } from "../modules/nylonpay";
import { saveOrder, updateOrder } from "../modules/orders";

const cartLineSchema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().min(1).max(10),
  size: z.enum(Object.keys(sizes) as [keyof typeof sizes]).default("medium"),
  milk: z.enum(milks).optional(),
  sweetness: z.enum(sweetness).optional(),
});

const paySchema = z.object({
  cart: z.array(cartLineSchema).min(1, "Your cart is empty").max(20),
  customerName: z.string().trim().min(1, "Enter your name"),
  phoneNumber: z.string().trim().min(9, "Enter a phone number"),
});

type PayInput = z.infer<typeof paySchema>;

/** Work out the total on the server, so the browser can't change prices. */
const priceCart = (cart: PayInput["cart"]) => {
  let total = 0;
  const lines: string[] = [];
  for (const line of cart) {
    const item = findMenuItem(line.itemId);
    if (!item) {
      return null;
    }
    total += unitPrice(item, line.size) * line.quantity;
    lines.push(`${line.quantity}× ${item.name}`);
  }
  return { total, summary: lines.join(", ") };
};

/** Ask the customer's phone for a mobile money payment, then track it with payment events. */
const payHandler = async (data: PayInput) => {
  const priced = priceCart(data.cart);
  if (!priced) {
    return Err("Something in your cart isn't on the menu.");
  }

  // Nylon Pay references must be UUIDs. Reusing one replays the same payment instead of charging twice.
  const reference = crypto.randomUUID();
  saveOrder({
    reference,
    item: priced.summary,
    amount: priced.total,
    state: "waiting",
    message: "Check your phone to approve the payment.",
  });

  // collectPayment throws only for invalid input, such as a badly formatted phone number.
  // Problems after that (bad keys, network) arrive as an "error" event below.
  const started = await safeTry(() =>
    nylonpay.collectPayment({
      reference,
      amount: priced.total,
      currency: "UGX",
      customer: { name: data.customerName, phoneNumber: data.phoneNumber },
      description: `Nile Coffee: ${priced.summary}`.slice(0, 120),
      // Sandbox only: the payment waits for a PIN in the dashboard's phone simulator.
      ...(isSandbox ? { prompt: "pin" as const } : {}),
    })
  );

  if (started.isErr) {
    console.log(`⚠️  ${reference} not started: ${started.error}`);
    updateOrder(reference, "failed", "Check the phone number and try again.");
    return Err("Check the phone number and try again.");
  }

  const payment = started.value;

  payment.on("success", () => {
    console.log(`✅ ${reference} paid: ${priced.summary}, ${priced.total} UGX`);
    updateOrder(reference, "paid", "Payment received. Your order is being prepared!");
  });

  payment.on("failed", ({ transaction }) => {
    console.log(`❌ ${reference} failed: ${transaction?.failureReason ?? "unknown reason"}`);
    updateOrder(reference, "failed", transaction?.statusText ?? "The payment didn't go through.");
  });

  payment.on("cancelled", () => {
    updateOrder(reference, "failed", "The payment was cancelled.");
  });

  payment.on("error", ({ error, reason }) => {
    console.log(`⚠️  ${reference} error (${reason}): ${error}`);
    const message =
      reason === "AUTH"
        ? "The shop's payment keys were rejected. Check NYLONPAY_API_KEY and NYLONPAY_API_SECRET in .env."
        : "We couldn't reach the payment service. Please try again.";
    updateOrder(reference, "failed", message);
  });

  return Ok({ reference, summary: priced.summary, amount: priced.total });
};

export const payAction = createAction({
  name: "pay",
  description: "Start a mobile money payment for the cart",
  validation: paySchema,
  handler: payHandler,
});
