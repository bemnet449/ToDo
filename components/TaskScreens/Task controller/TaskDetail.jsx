import {
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
  View,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  Modal,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import AntDesign from "@expo/vector-icons/AntDesign";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import Database from "../../Database/Database";
import CategorySelect from "./CategorySelect";
import NotificationComp from "../../Notification/NotificationComp";
import NotificationSchedule from "../../Notification/NotificationSchedule";

export default function TaskDetail({
  onSave,
  task,
  isModalVisible,
  toggleModal,
}) {
  const oldReminder = new Date(task.reminder);

  const [isEvent, setIsEvent] = useState(false);
  const [taskTitle, setTaskTitle] = useState(task.title);
  const [errorTittle, setErrorTittle] = useState(false);
  const [reminder, setReminder] = useState(oldReminder);
  const [notes, setNotes] = useState(task.notes);
  const [completed, setCompleted] = useState(task.completed);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [mode, setMode] = useState("date");
  const [category, setCategory] = useState(
    task.category
      ? {
          id: task.category,
          title: task.categoryTitle,
        }
      : null
  );
  const [isCategoryModalVisible, setIsCategoryModalVisible] = useState(false);
  const [endDate, setEndDate] = useState(new Date(task.endDate));
  const [notificationTimes, setNotificationTimes] = useState(
    task.notificationTimes
  );
  const [resetNotificationState, setResetNotificationState] = useState(false);

  useEffect(() => {
    if (task.startDate) {
      setIsEvent(true);
      setReminder(new Date(task.startDate));
    }
  }, [task.startDate]); // Runs only when task.startDate changes

  const showDateTimePicker = (mode) => {
    setMode(mode);
    setShowDatePicker(true);
  };

  const onChange = (event, selectedDate) => {
    if (selectedDate) {
      setReminder(selectedDate);
    }
    setShowDatePicker(false);
  };

  const reset = () => {
    setResetNotificationState(true);
    onSave();
    toggleModal();
  };

  const saveTaskFromModal = () => {
    if (taskTitle.trim() === "") {
      setErrorTittle(true);
      return;
    }

    Database.fullUpdateTask(
      task.id,
      completed === 1,
      taskTitle,
      reminder,
      category ? category.id : null,
      notes
    )
      .then(async (oldNotificationIds) => {
        reset();
        // Schedule notifications
        const scheduledNotifications =
          await NotificationSchedule.scheduleTaskNotifications(
            taskTitle,
            reminder,
            notificationTimes,
            oldNotificationIds
          );
        // Update notification IDs and notificatio Times to the database
        await Database.updateNotificationID(
          task.id,
          scheduledNotifications
        ).then(console.log("Inserted NotificationTimes"));
      })
      .catch((error) => {
        console.log("Failed to full update task:", error);
      });
  };

  const deleteFromDetail = () => {
    Database.deleteTask(task.id)
      .then(() => {
        reset();
        Database.getNotificationIdsByTaskId(task.id).then(
          async (oldNotificationIds) =>
            await NotificationSchedule.cancleOldNotifications(
              oldNotificationIds
            )
        );
      })
      .catch((error) => {
        console.log("Failed to delete task:", error);
      });
  };

  const updateFromDetail = () => {
    Database.updateTask(task.id, completed === 0)
      .then(() => {
        reset();
      })
      .catch((error) => {
        console.log("Failed to update task: ", error);
      });
  };

  const toggleCategoryModal = () => {
    setIsCategoryModalVisible(!isCategoryModalVisible);
  };

  const handleNotificationChange = useCallback((times) => {
    setNotificationTimes(times);
  }, []);

  return (
    <Modal
      transparent={true}
      visible={isModalVisible}
      animationType="slide"
      onRequestClose={toggleModal}
    >
      <TouchableOpacity style={styles.modalOverlay} onPress={toggleModal}>
        <KeyboardAvoidingView
          style={styles.modalContent}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <Animated.View style={styles.modalInner}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <Text style={styles.modalTitle}>
                {isEvent ? "Event's" : "Task's"} Details
              </Text>
              {errorTittle ? (
                <Text style={styles.errorTittleText}>Title can't be empty</Text>
              ) : null}
            </View>
            <View>
              <TextInput
                style={[styles.input, { marginBottom: 10 }]}
                placeholder="Task Title"
                onChangeText={setTaskTitle}
                value={taskTitle}
                editable={isEvent ? false : true}
              />
              {isEvent ? (
                <View
                  style={{
                    flexDirection: "row",
                    opacity: isEvent ? 0.5 : 1,
                    width: "100%",
                    justifyContent: "space-around",
                    alignItems: "center",
                    marginBottom: 10,
                  }}
                >
                  <View
                    style={[
                      styles.input,
                      {
                        flexDirection: "column",
                        alignItems: "center",
                      },
                    ]}
                  >
                    <Text style={{ fontSize: 18 }}>
                      {reminder.toLocaleDateString("default", {
                        year: "2-digit",
                        month: "short",
                        day: "numeric",
                      })}
                    </Text>
                    <Text style={{ fontSize: 18 }}>
                      {reminder.toLocaleTimeString([], {
                        hour: "numeric",
                        minute: "numeric",
                        hour12: true,
                      })}
                    </Text>
                  </View>
                  <AntDesign name="arrowright" size={24} color="black" />
                  <View
                    style={[
                      styles.input,
                      { flexDirection: "column", alignItems: "center" },
                    ]}
                  >
                    <Text style={{ fontSize: 18 }}>
                      {endDate.toLocaleDateString("default", {
                        year: "2-digit",
                        month: "short",
                        day: "numeric",
                      })}
                    </Text>
                    <Text style={{ fontSize: 18 }}>
                      {endDate.toLocaleTimeString([], {
                        hour: "numeric",
                        minute: "numeric",
                        hour12: true,
                      })}
                    </Text>
                  </View>
                </View>
              ) : (
                <View>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-around",
                      marginBottom: 10,
                    }}
                  >
                    <TouchableOpacity
                      style={styles.input}
                      onPress={() => showDateTimePicker("date")}
                    >
                      <Text style={{ fontSize: 18 }}>
                        {reminder
                          ? reminder.toLocaleDateString("default", {
                              year: "2-digit",
                              month: "short",
                              day: "numeric",
                            })
                          : "Set Reminder Date"}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.input}
                      onPress={() => showDateTimePicker("time")}
                    >
                      <Text style={{ fontSize: 18 }}>
                        {reminder
                          ? reminder.toLocaleTimeString([], {
                              hour: "numeric",
                              minute: "numeric",
                              hour12: true,
                            })
                          : "Set Reminder Time"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  {showDatePicker && (
                    <DateTimePicker
                      value={reminder}
                      mode={mode}
                      display={Platform.OS === "ios" ? "spinner" : "default"}
                      onChange={onChange}
                      onClose={
                        Platform.OS === "android"
                          ? () => setShowDatePicker(false)
                          : undefined
                      }
                    />
                  )}

                  {/* Notification Comp */}
                  <NotificationComp
                    notificationTimes={notificationTimes}
                    onChangeNotificationTimes={handleNotificationChange}
                    resetNotificationState={resetNotificationState}
                  />
                  <TouchableOpacity
                    style={[styles.input, { marginBottom: 10 }]}
                    onPress={toggleCategoryModal}
                  >
                    <Text style={{ fontSize: 18 }}>
                      {category ? category.title : "Select Category"}
                    </Text>
                  </TouchableOpacity>
                  <CategorySelect
                    visible={isCategoryModalVisible}
                    onClose={toggleCategoryModal}
                    onSelect={(selectedCategory) => {
                      setCategory(selectedCategory);
                      toggleCategoryModal();
                    }}
                  />
                </View>
              )}

              <View
                style={[
                  styles.input,
                  {
                    justifyContent: "flex-start",
                    alignItems: "center",
                    flexDirection: "row",
                    opacity: isEvent ? 0.5 : 1,
                    marginBottom: 10,
                  },
                ]}
              >
                <MaterialIcons name="notes" size={24} color="black" />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Notes"
                  value={notes}
                  onChangeText={setNotes}
                  editable={isEvent ? false : true}
                />
              </View>

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-around",
                  marginVertical: 10,
                  opacity: isEvent ? 0.5 : 1,
                }}
              >
                <TouchableOpacity
                  style={styles.updateButton}
                  onPress={deleteFromDetail}
                >
                  <Text style={[styles.updateButtonText, { color: "red" }]}>
                    Delete
                  </Text>
                </TouchableOpacity>
                {completed ? (
                  <TouchableOpacity
                    style={styles.updateButton}
                    onPress={updateFromDetail}
                  >
                    <Text style={[styles.updateButtonText, { color: "green" }]}>
                      Undo
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={styles.updateButton}
                    onPress={updateFromDetail}
                  >
                    <Text style={[styles.updateButtonText, { color: "green" }]}>
                      Done
                    </Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.updateButton}
                  onPress={saveTaskFromModal}
                >
                  <Text style={[styles.updateButtonText, { color: "#007bff" }]}>
                    Save
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>
        </KeyboardAvoidingView>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    backgroundColor: "rgba(0,0,0,0.3)",
    flex: 1,
  },
  modalContent: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  modalInner: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    gap: 10,
    zIndex: 3,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "500",
  },
  errorTittleText: {
    color: "red",
    position: "absolute",
    right: 0,
    bottom: 0,
  },
  input: {
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 20,
    borderRadius: 5,
  },
  updateButton: {
    width: "30%",
    justifyContent: "center",
    alignItems: "center",
  },
  updateButtonText: {
    fontSize: 18,
  },
});
