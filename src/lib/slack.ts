import config from "@config";

function icon(level: "info" | "warn" | "error") {
  if (level === "error") return "🟥";
  if (level === "warn") return "🟨";
  return "🟩";
}

async function post(
  channel: string,
  level: "info" | "warn" | "error",
  title: string,
  context?: Record<string, unknown>
): Promise<void> {
  if (!config.SLACK_BOT_TOKEN || !channel) return;

  let text = `${icon(level)} *${title}*`;
  if (context) {
    text += "\n```" + JSON.stringify(context, null, 2) + "```";
  }

  try {
    await fetch("https://slack.com/api/chat.postMessage", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.SLACK_BOT_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ channel, text })
    });
  } catch (err) {
    console.error("[slack] failed to send:", err instanceof Error ? err.message : err);
  }
}

export const slack = {
  info: (title: string, context?: Record<string, unknown>) =>
    post(config.SLACK_CHANNEL_INFO, "info", title, context),
  warn: (title: string, context?: Record<string, unknown>) =>
    post(config.SLACK_CHANNEL_INFO, "warn", title, context),
  error: (title: string, context?: Record<string, unknown>) =>
    post(config.SLACK_CHANNEL_ERRORS, "error", title, context)
};
