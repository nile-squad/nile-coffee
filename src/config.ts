/** Read settings from .env in one place, and stop early with a clear message if keys are missing. */
const readRequired = (name: string) => {
  const value = process.env[name];
  if (!value) {
    console.error(`\n❌ Missing ${name}. Copy .env.example to .env and add your Nylon Pay sandbox keys.\n`);
    process.exit(1);
  }
  return value;
};

export const config = {
  nylonpayApiKey: readRequired("NYLONPAY_API_KEY"),
  nylonpayApiSecret: readRequired("NYLONPAY_API_SECRET"),
  port: Number(process.env.PORT ?? 8000),
};

/**
 * Set NYLONPAY_SANDBOX=false only with live keys. Nylon Pay decides the real mode from the key itself;
 * this flag just turns on the sandbox PIN prompt and the startup message.
 */
export const isSandbox = process.env.NYLONPAY_SANDBOX !== "false";
