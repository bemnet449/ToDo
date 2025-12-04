import React, { useEffect, useState } from "react";
import {
  Animated,
  StyleSheet,
  Dimensions,
  PanResponder,
  TouchableOpacity,
} from "react-native";
import AntDesign from "@expo/vector-icons/AntDesign";

import CalendarGrid from "./CalendarGrid";
import EventList from "./EventList";

export default function CalendarHome() {
  const [selectedDay, setSelectedDay] = useState(new Date());
  const [calendarGridHeight] = useState(new Animated.Value(0));
  const [showWeek, setShowWeek] = useState(false);

  const screenHeight = Dimensions.get("window").height;

  useEffect(() => {
    adjustHeights();
  }, [showWeek]);

  const handleDayPress = (date) => {
    setSelectedDay(date);
  };

  const adjustHeights = () => {
    Animated.parallel([
      Animated.timing(calendarGridHeight, {
        toValue: showWeek ? screenHeight * 0.182 : screenHeight * 0.45,
        duration: 500,
        useNativeDriver: false,
      }),
    ]).start();
  };

  const toggleView = () => {
    setShowWeek(!showWeek);
  };

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (evt, gestureState) => {
      const { dx, dy } = gestureState;
      return Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 20;
    },
    onPanResponderMove: (evt, gestureState) => {
      const { dy } = gestureState;

      if (dy < 0 && !showWeek) {
        toggleView(); // Switch to week view
      } else if (dy > 0 && showWeek) {
        toggleView(); // Switch to month view
      }
    },
  });

  return (
    <Animated.View style={styles.container}>
      <Animated.View
        style={{ height: calendarGridHeight }}
        {...panResponder.panHandlers}
      >
        <CalendarGrid
          selectedDay={selectedDay}
          onDayPress={handleDayPress}
          showWeek={showWeek}
        />
      </Animated.View>

      <Animated.View style={[styles.eventListContainer]}>
        <TouchableOpacity style={styles.viewBTN} onPress={toggleView}>
          {showWeek ? (
            <AntDesign name="down" size={24} color="#007bff" />
          ) : (
            <AntDesign name="up" size={24} color="#007bff" />
          )}
        </TouchableOpacity>
        <EventList selectedDay={selectedDay} scrollEventThrottle={16} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  eventListContainer: {
    flex: 1,
    borderTopWidth: 1,
    padding: 10,
    borderTopColor: "#007bff",
    backgroundColor: "#fff",
  },
  viewBTN: {
    width: Dimensions.get("window").width * 0.1,
    height: Dimensions.get("window").width * 0.1,
    borderRadius: 50,
    backgroundColor: "#fff",
    position: "absolute",
    zIndex: 3,
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    top: 0,
    transform: [{ translateY: -Dimensions.get("window").width * 0.05 }],
    borderColor: "#007bff",
    borderWidth: 1,
  },
});
