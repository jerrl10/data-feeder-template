import "dotenv/config";
import env from "env-var";

const config = {
  PORT: env.get("PORT").default(3000).asPortNumber(),
  DOWNLOADS_DIR: env.get("DOWNLOADS_DIR").default("downloads").asString(),

  // Add API keys here, e.g.:
  // EXAMPLE_API_KEY: env.get("EXAMPLE_API_KEY").required().asString(),
  // EXAMPLE_CREDITS_PER_MINUTE: env.get("EXAMPLE_CREDITS_PER_MINUTE").default(100).asIntPositive(),

  IS_PRIMARY: env.get("IS_PRIMARY").default("false").asBool(),
  EXAMPLE_ENABLED: env.get("EXAMPLE_ENABLED").default("true").asBool(),

  SLACK_BOT_TOKEN: env.get("SLACK_BOT_TOKEN").default("").asString(),
  SLACK_CHANNEL_INFO: env.get("SLACK_CHANNEL_INFO").default("").asString(),
  SLACK_CHANNEL_ERRORS: env.get("SLACK_CHANNEL_ERRORS").default("").asString()
} as const;

export default config;
