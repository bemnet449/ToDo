import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import CheckBox from "expo-checkbox";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import Database from "../Database/Database";
import AddTask from "../TaskScreens/Task controller/AddTask";
import TaskDetail from "../TaskScreens/Task controller/TaskDetail";
import NotificationSchedule from "../Notification/NotificationSchedule";

export default function UpComing() {
  const [tasks, setTasks] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [isTaskDetailVisible, setIsTaskDetailVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      Database.initDB();
      loadTasks();
    }, [])
  );

  const loadTasks = () => {
    Database.fetchTasks("upcoming")
      .then((data) => {
        setTasks(data);
      })
      .catch((error) => console.error("Failed to fetch tasks:", error));
  };

  const toggleTaskCompletion = (id, completed) => {
    Database.updateTask(id, completed)
      .then(loadTasks)
      .catch((error) => console.error("Failed to update task:", error));
  };

  const deleteTask = (id) => {
    Database.deleteTask(id)
      .then(
        () =>
          Database.getNotificationIdsByTaskId(id).then(
            async (oldNotificationIds) =>
              await NotificationSchedule.cancleOldNotifications(
                oldNotificationIds
              )
          ),
        loadTasks()
      )
      .catch((error) => console.error("Failed to delete task:", error));
  };

  const toggleModal = () => {
    if (isTaskDetailVisible) {
      setSelectedTaskId(null); // closing the modal remove the selected Id
    }
    setIsTaskDetailVisible(!isTaskDetailVisible);
  };

  const renderTaskItem = ({ item }) => {
    const isSelected = selectedTaskId === item.id;

    return (
      <TouchableOpacity
        style={styles.taskItem}
        onPress={() => {
          setSelectedTaskId(isSelected ? null : item.id);
          setIsTaskDetailVisible(true); // Show the modal
        }}
      >
        <View style={styles.taskInfo}>
          <Text
            style={[
              styles.taskTitle,
              item.completed
                ? {
                    textDecorationLine: "line-through",
                    paddingLeft: 10,
                    color: "#7e7e7e",
                  }
                : null,
            ]}
          >
            {item.title}
          </Text>
          {item.completed ? (
            <TouchableOpacity
              style={{ marginRight: 5 }}
              onPress={() => deleteTask(item.id)}
            >
              <MaterialIcons name="cancel" size={24} color="red" />
            </TouchableOpacity>
          ) : (
            <></>
          )}
          <CheckBox
            value={item.completed === 1}
            onValueChange={() =>
              toggleTaskCompletion(item.id, item.completed === 0)
            }
            style={styles.checkBox}
          />
        </View>
        {isSelected ? (
          <TaskDetail
            onSave={loadTasks}
            task={item}
            isModalVisible={isTaskDetailVisible}
            toggleModal={toggleModal}
          />
        ) : (
          <></>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderTaskItem}
        style={styles.taskList}
      />
      <AddTask onAdd={loadTasks} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingBottom: 10,
  },
  taskList: {},
  // style in list render
  taskItem: {
    marginBottom: 10,
    padding: 0,
    borderRadius: 5,
  },
  taskInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  taskTitle: {
    flex: 1,
    fontSize: 20,
  },
  checkBox: {
    marginRight: 10,
    borderRadius: 50,
  },
  taskDetails: {
    marginTop: 10,
  },
  // styles in render ended
  saveButton: {
    backgroundColor: "#007bff",
    padding: 10,
    borderRadius: 5,
    alignItems: "center",
    marginTop: 20,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 18,
  },
});
