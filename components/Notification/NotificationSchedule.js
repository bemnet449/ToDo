import * as Notifications from "expo-notifications";
import { subMinutes, subHours, subDays, subWeeks } from "date-fns"; // For manipulating dates

export default {
  // Helper to convert notificationTime to actual time before the reminder
  getTimeBeforeReminder: (reminderDate, num, unit) => {
    switch (unit) {
      case "minutes":
        return subMinutes(new Date(reminderDate), num);
      case "hours":
        return subHours(new Date(reminderDate), num);
      case "days":
        return subDays(new Date(reminderDate), num);
      case "weeks":
        return subWeeks(new Date(reminderDate), num);
      default:
        return null;
    }
  },

  cancleOldNotifications: async (oldNotificationIds) => {
    for (const { notificationId } of oldNotificationIds) {
      // Ensure notificationId is valid and not null before canceling
      if (notificationId) {
        try {
          await Notifications.cancelScheduledNotificationAsync(notificationId);
          console.log("Canceled notification with ID:", notificationId);
        } catch (error) {
          console.error(
            `Failed to cancel notification with ID ${notificationId}:`,
            error
          );
        }
      } else {
        console.log("Skipping invalid or null notificationId");
      }
    }
    console.log("Old notifications processing completed");
  },

  // Function to schedule task notifications
  async scheduleTaskNotifications(
    taskTitle,
    reminder,
    notificationTimes,
    oldNotificationIds
  ) {
    // Cancel any existing old notifications
    if (oldNotificationIds && oldNotificationIds.length > 0) {
      await this.cancleOldNotifications(oldNotificationIds);
    } else {
      console.log("No old notifications to cancel");
    }

    const scheduledNotifications = []; // Holds notification time and ID pairs

    // Schedule new notifications for the provided notificationTimes
    for (const notificationTime of notificationTimes) {
      // Create an object to store the notification time and its ID
      const scheduledNotification = { notificationTime, notificationId: null };

      // Calculate the time before the reminder
      const notificationTimeBefore = this.getTimeBeforeReminder(
        reminder,
        notificationTime.num,
        notificationTime.opt
      );

      if (notificationTimeBefore && notificationTimeBefore > new Date()) {
        try {
          // Schedule the notification
          const notificationId = await Notifications.scheduleNotificationAsync({
            content: {
              title: taskTitle,
              body: `Reminder for: ${new Date(reminder).toLocaleTimeString([], {
                hour: "numeric",
                minute: "numeric",
                hour12: true,
              })}`,
            },
            trigger: {
              date: notificationTimeBefore, // Schedule at this specific time
            },
          });

          // Store the notification ID in the object
          scheduledNotification.notificationId = notificationId;
          console.log("Scheduled notification with ID:", notificationId);
        } catch (error) {
          console.error("Failed to schedule notification:", error);
        }
      } else {
        console.log("Notification time is invalid or in the past, skipping...");
      }

      // Push the scheduled notification (with or without ID) into the array
      scheduledNotifications.push(scheduledNotification);
    }

    // Return the array of scheduled notifications with their times and IDs
    return scheduledNotifications;
  },
};
