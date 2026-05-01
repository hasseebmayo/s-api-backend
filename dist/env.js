"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-disable node/no-process-env */
const dotenv_1 = require("dotenv");
const dotenv_expand_1 = require("dotenv-expand");
const node_path_1 = __importDefault(require("node:path"));
const zod_1 = require("zod");
const optionalNonEmptyString = zod_1.z.preprocess((value) => (value === "" ? undefined : value), zod_1.z.string().min(1).optional());
(0, dotenv_expand_1.expand)((0, dotenv_1.config)({
    path: node_path_1.default.resolve(process.cwd(), process.env.NODE_ENV === "test" ? ".env.test" : ".env"),
    debug: true
}));
const EnvSchema = zod_1.z.object({
    PORT_NO: zod_1.z.coerce.number(),
    DATABASE_URL: zod_1.z.string(),
    REDIS_URL: zod_1.z.string(),
    SYNC_WORKER_CONCURRENCY: zod_1.z.coerce.number().int().positive().default(5),
    SHOPIFY_SCOPE: zod_1.z.string().min(1),
    SHOPIFY_1_CLIENT_KEY: zod_1.z.string().min(1),
    SHOPIFY_1_SECRET_KEY: zod_1.z.string().min(1),
    SHOPIFY_1_ACCESS_TOKEN: zod_1.z.string().min(1),
    SHOPIFY_1_DOMAIN: zod_1.z.string().min(1),
    SHOPIFY_1_LOCATION_ID: optionalNonEmptyString,
    SHOPIFY_2_CLIENT_KEY: zod_1.z.string().min(1),
    SHOPIFY_2_SECRET_KEY: zod_1.z.string().min(1),
    SHOPIFY_2_ACCESS_TOKEN: zod_1.z.string().min(1),
    SHOPIFY_2_DOMAIN: zod_1.z.string().min(1),
    SHOPIFY_2_LOCATION_ID: optionalNonEmptyString,
    //   DATABASE_AUTH_TOKEN: z.string().optional(),
});
// eslint-disable-next-line ts/no-redeclare
const { data: env, error } = EnvSchema.safeParse(process.env);
if (error) {
    console.error("❌ Invalid env:");
    console.error(JSON.stringify(error.flatten().fieldErrors, null, 2));
    process.exit(1);
}
// biome-ignore lint/style/noNonNullAssertion: <explanation
exports.default = env;
