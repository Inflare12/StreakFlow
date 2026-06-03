import { requireEnv } from "@/lib/env";

export type PushNotification = {
  externalUserIds: string[];
  heading: string;
  message: string;
  url?: string;
};

export async function sendPushNotification(notification: PushNotification) {
  const response = await fetch("https://onesignal.com/api/v1/notifications", {
    method: "POST",
    headers: {
      "Authorization": `Basic ${requireEnv("ONESIGNAL_REST_API_KEY")}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      app_id: requireEnv("ONESIGNAL_APP_ID"),
      include_external_user_ids: notification.externalUserIds,
      headings: { en: notification.heading },
      contents: { en: notification.message },
      url: notification.url
    })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`OneSignal push failed: ${response.status} ${body}`);
  }

  return response.json();
}

export function buildStreakRescueMessage(streakDays: number) {
  return `Don't lose your ${streakDays}-day streak! Focus for just 15 minutes to lock it in tonight! ⏳`;
}
