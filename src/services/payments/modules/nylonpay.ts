import { createNylonPay } from "@nile-squad/nylonpay-ts";
import { config } from "@/config";

export const nylonpay = createNylonPay({
  apiKey: config.nylonpayApiKey,
  apiSecret: config.nylonpayApiSecret,
});
