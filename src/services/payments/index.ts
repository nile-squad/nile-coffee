import { createService } from "@nilejs/nile";
import { menuAction } from "./actions/menu";
import { payAction } from "./actions/pay";
import { statusAction } from "./actions/status";
import { verifyPhoneAction } from "./actions/verify-phone";

export const paymentsService = createService({
  name: "payments",
  description: "Sell coffee and take mobile money payments with Nylon Pay",
  actions: [menuAction, verifyPhoneAction, payAction, statusAction],
});
