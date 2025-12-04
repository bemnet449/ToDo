import React, { useEffect, useState, useMemo } from "react";
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Modal,
} from "react-native";
import * as Calendar from "expo-calendar";

import Database from "../Database/Database";
import AddTask from "../TaskScreens/Task controller/AddTask";
import TaskDetail from "../TaskScreens/Task controller/TaskDetail";

export default function EventList({ selectedDay }) {
  const [allItems, setAllItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const fetchEventsForDay = async (date) => {
    const calendars = await Calendar.getCalendarsAsync(
      Calendar.EntityTypes.EVENT
    );

    if (calendars.length === 0) {
      console.log("No calendars available to fetch events.");
      return [];
    }

    const startOfDay = new Date(date);
    startOfDay.setHours(3, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(27, 0, 0, 0);

    try {
      const eventsForDay = await Calendar.getEventsAsync(
        calendars.map((cal) => cal.id),
        startOfDay,
        endOfDay
      );
      return eventsForDay;
    } catch (err) {
      console.log("Error fetching events: ", err);
      return [];
    }
  };

  const fetchTasks = async (date) => {
    try {
      const eventTasks = await Database.fetchTaskForCalendar(date);
      return eventTasks;
    } catch (err) {
      console.log("Error fetching tasks: ", err);
      return [];
    }
  };

  const fetchData = async () => {
    const eventsForDay = await fetchEventsForDay(selectedDay);
    const eventTasks = await fetchTasks(selectedDay);

    const combinedData = [...eventsForDay, ...eventTasks].sort((a, b) => {
      const dateA = new Date(a.startDate || a.reminder).getTime();
      const dateB = new Date(b.startDate || b.reminder).getTime();
      return dateA - dateB;
    });

    setAllItems(combinedData);
  };

  useEffect(() => {
    fetchData();
  }, [selectedDay]);

  const memoizedItems = useMemo(() => allItems, [allItems]);

  const handlePressItem = (item) => {
    setSelectedItem(item);
    setModalVisible(true);
  };

  const closeModal = () => {
    setSelectedItem(null);
    setModalVisible(false);
    fetchData();
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity onPress={() => handlePressItem(item)}>
      <View style={styles.eventItem}>
        <View
          style={[
            styles.Indicator,
            { backgroundColor: item.startDate ? "#707070" : "#007bff" },
          ]}
        ></View>
        <Text style={styles.eventTitle}>{item.title}</Text>
        {item.startDate && (
          <Text style={styles.eventInfo}>
            {new Date(item.startDate).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })}{" "}
            -{" "}
            {new Date(item.endDate).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })}
          </Text>
        )}
        {item.reminder && (
          <View style={styles.eventInfo}>
            <Text>
              {new Date(item.reminder).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              })}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={memoizedItems}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        ListEmptyComponent={() => (
          <View style={styles.noItemsContainer}>
            <Text style={styles.noItemsText}>Nothing found 😢</Text>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 1 }}
        scrollEventThrottle={16}
      />
      <View style={styles.addTaskContainer}>
        <AddTask onAdd={fetchData} selectedDate={selectedDay} />
      </View>

      {/* Task/ Event Detail Modal */}
      {selectedItem && (
        <Modal transparent={true} visible={modalVisible} animationType="slide">
          <TouchableOpacity style={[styles.modalOverlay]} onPress={closeModal}>
            <TaskDetail detailTask={closeModal} task={selectedItem} />
          </TouchableOpacity>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  eventItem: {
    paddingVertical: 8,
    paddingHorizontal: 30,
    backgroundColor: "#f5f5f5",
    marginBottom: 5,
    borderRadius: 5,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: "500",
  },
  eventInfo: {
    fontSize: 14,
    color: "#777",
  },
  Indicator: {
    width: 30,
    height: 5,
    transform: "rotateZ(90deg)",
    position: "relative",
    top: 20,
    left: -30,
    borderRadius: 3,
  },
  noItemsContainer: {
    justifyContent: "center",
    alignItems: "center",
    margin: 10,
    minHeight: 330,
  },
  noItemsText: {
    fontSize: 18,
    color: "#000",
  },
  addTaskContainer: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: "#fff",
    paddingTop: 15,
    paddingHorizontal: 15,
  },
  // modal part
  modalOverlay: {
    backgroundColor: "rgba(0,0,0,0.3)",
    flex: 1,
  },
});
