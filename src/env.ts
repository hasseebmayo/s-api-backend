/* eslint-disable node/no-process-env */
import { config } from "dotenv";
import { expand } from "dotenv-expand";
import path from "node:path";
import { z } from "zod";

expand(
  config({

    path: path.resolve(
      process.cwd(),
      process.env.NODE_ENV === "test" ? ".env.test" : ".env",
    ),
    debug:true
  }),
);

const EnvSchema = z.object({
  PORT_NO: z.coerce.number(),
  DATABASE_URL: z.string(),
  REDIS_URL: z.string(),
  SHOPIFY_SCOPE: z.string().min(1),
  SHOPIFY_1_CLIENT_KEY: z.string().min(1),
  SHOPIFY_1_SECRET_KEY: z.string().min(1),
  SHOPIFY_1_ACCESS_TOKEN: z.string().min(1),
  SHOPIFY_1_DOMAIN: z.string().min(1),
  SHOPIFY_2_CLIENT_KEY: z.string().min(1),
  SHOPIFY_2_SECRET_KEY: z.string().min(1),
  SHOPIFY_2_ACCESS_TOKEN: z.string().min(1),
  SHOPIFY_2_DOMAIN: z.string().min(1),
  //   DATABASE_AUTH_TOKEN: z.string().optional(),
});

export type env = z.infer<typeof EnvSchema>;

// eslint-disable-next-line ts/no-redeclare
const { data: env, error } = EnvSchema.safeParse(process.env);

if (error) {
  console.error("❌ Invalid env:");
  console.error(JSON.stringify(error.flatten().fieldErrors, null, 2));
  process.exit(1);
}

// biome-ignore lint/style/noNonNullAssertion: <explanation
export default env!;
