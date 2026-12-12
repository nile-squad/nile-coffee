/**
 * Orders kept in memory for the demo. A real shop would save these in a database.
 * The Nylon Pay payment events update them, and the page asks for the latest state.
 */
export type OrderState = "waiting" | "paid" | "failed";

export type Order = {
  reference: string;
  item: string;
  amount: number;
  state: OrderState;
  message: string;
};

const orders = new Map<string, Order>();

export const saveOrder = (order: Order) => {
  orders.set(order.reference, order);
};

export const updateOrder = (reference: string, state: OrderState, message: string) => {
  const order = orders.get(reference);
  if (order) {
    orders.set(reference, { ...order, state, message });
  }
};

export const getOrder = (reference: string) => orders.get(reference);
