import {
  Text,
  Animated,
  StyleSheet,
  View,
  TextInput,
  Platform,
  Modal,
  KeyboardAvoidingView,
  TouchableOpacity,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import Database from "../../Database/Database";
import CategorySelect from "./CategorySelect";
import NotificationComp from "../../Notification/NotificationComp";
import NotificationSchedule from "../../Notification/NotificationSchedule";

export default function AddTask({ onAdd, selectedDate }) {
  const now = new Date();
  now.setHours(now.getTime() + 1, 0, 0, 0);
  const [taskTitle, setTaskTitle] = useState("");
  const [errorTittle, setErrorTittle] = useState(false);
  const [reminder, setReminder] = useState(
    selectedDate
      ? new Date(selectedDate.getTime() + 60 * 60 * 1000)
      : new Date(now)
  );
  const [category, setCategory] = useState(null);
  const [notes, setNotes] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [mode, setMode] = useState("date");

  const [notificationTimes, setNotificationTimes] = useState([
    { num: 10, opt: "minutes" },
  ]);
  const [resetNotificationState, setResetNotificationState] = useState(false);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isCategoryModalVisible, setIsCategoryModalVisible] = useState(false);

  useEffect(() => {
    setReminder(() => {
      return selectedDate ? new Date(selectedDate) : new Date();
    });
  }, [selectedDate, isModalVisible]);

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
    setTaskTitle("");
    setNotificationTimes([{ num: 10, opt: "minutes" }]); // Reset notificationTimes to default
    setResetNotificationState(true);
    onAdd();
  };

  const addTaskToDatabase = () => {
    Database.addTask(
      taskTitle.trim(),
      reminder,
      category ? category.id : null,
      notes
    )
      .then(async (taskID) => {
        const scheduledNotifications =
          await NotificationSchedule.scheduleTaskNotifications(
            taskTitle,
            reminder,
            notificationTimes
          );

        // Add notification IDs and notificatio Times to the database
        await Database.updateNotificationID(taskID, scheduledNotifications)
          .then(() => {
            console.log("Inserted NotificationTimes");
          })
          .catch((error) =>
            console.error("Failed to update notification IDs", error)
          );
        reset();
      })
      .catch((error) => console.error("Failed to add task:", error));
  };

  const handleAddPress = () => {
    if (taskTitle.trim() !== "") {
      addTaskToDatabase();
    } else {
      toggleModal();
    }
  };

  const toggleModal = () => {
    reset();
    setIsModalVisible(!isModalVisible);
  };

  const addTaskFromModal = () => {
    if (taskTitle.trim() === "") {
      setErrorTittle(true);
      return;
    }
    addTaskToDatabase();
    toggleModal();
  };

  const toggleCategoryModal = () => {
    setIsCategoryModalVisible(!isCategoryModalVisible);
  };

  const handleNotificationChange = useCallback((times) => {
    setNotificationTimes(times);
  }, []);

  return (
    <View>
      <TextInput
        style={styles.firstInput}
        onChangeText={setTaskTitle}
        value={taskTitle}
        placeholder="New task"
      />
      <TouchableOpacity style={styles.firstAddButton} onPress={handleAddPress}>
        <Text style={styles.firstAddButtonText}>+</Text>
      </TouchableOpacity>
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={toggleModal}
      >
        <TouchableOpacity style={styles.modalBackground} onPress={toggleModal}>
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
                <Text style={styles.modalTitle}>Add Task</Text>
                {errorTittle ? (
                  <Text style={styles.errorTittleText}>Title is Required</Text>
                ) : null}
              </View>
              <View>
                <TextInput
                  style={[styles.input, { marginBottom: 10 }]}
                  placeholder="Task Title"
                  onChangeText={setTaskTitle}
                  value={taskTitle}
                />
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

                <View
                  style={[
                    styles.input,
                    {
                      justifyContent: "flex-start",
                      alignItems: "center",
                      flexDirection: "row",
                      marginBottom: 10,
                    },
                  ]}
                >
                  <MaterialIcons name="notes" size={24} color="black" />
                  <TextInput
                    style={[styles.input, { flex: 1, margin: 0 }]}
                    placeholder="Notes"
                    value={notes}
                    onChangeText={setNotes}
                  />
                </View>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={addTaskFromModal}
                >
                  <Text style={styles.addButtonText}>Add</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </KeyboardAvoidingView>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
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
  addButton: {
    backgroundColor: "#007bff",
    padding: 10,
    borderRadius: 5,
    alignItems: "center",
  },
  addButtonText: {
    color: "#fff",
    fontSize: 18,
  },
  firstInput: {
    width: "80%",
    marginBottom: 10,
    backgroundColor: "#e0e0e0",
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 20,
    borderRadius: 5,
  },
  firstAddButton: {
    top: -10,
    right: 0,
    position: "absolute",
    backgroundColor: "#007bff",
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    height: 55,
    width: 55,
  },
  firstAddButtonText: {
    fontSize: 35,
    color: "#fff",
  },
});
