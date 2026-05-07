import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { BabyProfile, VaccineRecord } from "@/contexts/AppContext";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === "granted") return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

export async function scheduleVaccineNotifications(babies: BabyProfile[]) {
  if (Platform.OS === "web") return;

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();

    const granted = await requestNotificationPermission();
    if (!granted) return;

    const now = new Date();
    const upcoming: Array<{ baby: BabyProfile; vaccine: VaccineRecord; daysUntil: number }> = [];

    for (const baby of babies) {
      for (const vaccine of baby.vaccineRecords) {
        if (vaccine.status !== "upcoming") continue;
        const due = new Date(vaccine.scheduledDate + "T09:00:00");
        const daysUntil = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        if (daysUntil >= 0 && daysUntil <= 60) {
          upcoming.push({ baby, vaccine, daysUntil });
        }
      }
    }

    for (const { baby, vaccine, daysUntil } of upcoming) {
      const due = new Date(vaccine.scheduledDate + "T09:00:00");

      if (daysUntil === 0) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `💉 Vaccine Due Today — ${baby.name}`,
            body: `${vaccine.name} (Dose ${vaccine.doseNumber}) is due today. Don't forget to schedule an appointment!`,
            data: { babyId: baby.id, vaccineId: vaccine.id },
          },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, repeats: false },
        });
      } else if (daysUntil === 1) {
        const tomorrow = new Date(due);
        tomorrow.setDate(tomorrow.getDate() - 1);
        tomorrow.setHours(9, 0, 0, 0);
        if (tomorrow > now) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: `⏰ Vaccine Tomorrow — ${baby.name}`,
              body: `${vaccine.name} (Dose ${vaccine.doseNumber}) is due tomorrow!`,
              data: { babyId: baby.id, vaccineId: vaccine.id },
            },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: tomorrow },
          });
        }
      } else if (daysUntil === 7) {
        const week = new Date(due);
        week.setDate(week.getDate() - 7);
        week.setHours(9, 0, 0, 0);
        if (week > now) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: `📅 Vaccine in 1 Week — ${baby.name}`,
              body: `${vaccine.name} (Dose ${vaccine.doseNumber}) is due in 7 days on ${formatDate(vaccine.scheduledDate)}.`,
              data: { babyId: baby.id, vaccineId: vaccine.id },
            },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: week },
          });
        }
      } else if (daysUntil === 30) {
        const month = new Date(due);
        month.setDate(month.getDate() - 30);
        month.setHours(9, 0, 0, 0);
        if (month > now) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: `🗓️ Upcoming Vaccine — ${baby.name}`,
              body: `${vaccine.name} (Dose ${vaccine.doseNumber}) is due in 30 days on ${formatDate(vaccine.scheduledDate)}.`,
              data: { babyId: baby.id, vaccineId: vaccine.id },
            },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: month },
          });
        }
      }
    }
  } catch (e) {
    console.warn("Failed to schedule vaccine notifications", e);
  }
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export async function getScheduledVaccineNotificationsCount(): Promise<number> {
  if (Platform.OS === "web") return 0;
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    return scheduled.length;
  } catch {
    return 0;
  }
}
