import { createAction } from "@nilejs/nile";
import { Err, Ok } from "@nilejs/nile/fp";
import z from "zod";
import { nylonpay } from "../modules/nylonpay";

const verifyPhoneSchema = z.object({
  phoneNumber: z.string().trim().min(9, "Enter a phone number"),
});

type VerifyPhoneInput = z.infer<typeof verifyPhoneSchema>;

/** Look up the name registered on the mobile money account, so the customer can confirm it's them. */
const verifyPhoneHandler = async (data: VerifyPhoneInput) => {
  const result = await nylonpay.verifyPhone({
    phoneNumber: data.phoneNumber,
    purpose: "collection",
  });

  if (result.isErr) {
    return Err("We couldn't check that number. Please try again.");
  }

  return Ok({
    verified: result.value.verified,
    customerName: result.value.customerName,
  });
};

export const verifyPhoneAction = createAction({
  name: "verify-phone",
  description: "Show the name registered on a mobile money number",
  validation: verifyPhoneSchema,
  handler: verifyPhoneHandler,
});
