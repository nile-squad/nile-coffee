import { createAction } from "@nilejs/nile";
import { Err, Ok } from "@nilejs/nile/fp";
import z from "zod";
import { getOrder } from "../modules/orders";

const statusSchema = z.object({
  reference: z.string().min(1, "Reference is required"),
});

type StatusInput = z.infer<typeof statusSchema>;

/** The page calls this every few seconds to see if the order is paid yet. */
const statusHandler = (data: StatusInput) => {
  const order = getOrder(data.reference);
  if (!order) {
    return Err("Order not found.");
  }

  return Ok({ order });
};

export const statusAction = createAction({
  name: "status",
  description: "Check whether an order has been paid",
  validation: statusSchema,
  handler: statusHandler,
});
