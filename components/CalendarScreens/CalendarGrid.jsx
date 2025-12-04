import React, { useState, useEffect, useRef } from "react";
import { View, Text, Animated, StyleSheet } from "react-native";

import MonthGrid from "./grids/MonthGrid";
import WeekGrid from "./grids/WeekGrid";

export default function CalendarGrid({ selectedDay, onDayPress, showWeek }) {
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const translateYWeek = useRef(new Animated.Value(0)).current;
  const translateYMonth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Reset animation values
    translateYWeek.setValue(showWeek ? 0 : 80);
    translateYMonth.setValue(showWeek ? 0 : -300);

    // Animate
    Animated.parallel([
      Animated.timing(translateYWeek, {
        toValue: showWeek ? 80 : 0, // Move up or down
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(translateYMonth, {
        toValue: showWeek ? -300 : 0, // Move up or down
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, [showWeek]);

  const renderWeekdayLabels = () => {
    const weekdays = ["S", "M", "T", "W", "T", "F", "S"];
    return (
      <View style={styles.weekdayContainer}>
        {weekdays.map((day, index) => (
          <Text
            key={index}
            style={[
              styles.weekdayText,
              index === 5 ? styles.friday : null,
              index === 6 ? styles.saturday : null,
              index === 0 ? styles.sunday : null,
            ]}
          >
            {day}
          </Text>
        ))}
      </View>
    );
  };

  return (
    <View style={{ backgroundColor: "#fff" }}>
      <Text style={styles.title}>
        {selectedMonth.toLocaleString("default", { month: "short" })}
      </Text>
      {renderWeekdayLabels()}
      <Animated.View
        style={{
          transform: [{ translateY: translateYWeek }],
          position: "absolute",
          zIndex: showWeek ? 2 : 0,
        }}
      >
        <WeekGrid
          selectedDay={selectedDay}
          selectedMonth={selectedMonth}
          onDayPress={onDayPress}
          onMonthChange={(newMonth) => setSelectedMonth(newMonth)}
        />
      </Animated.View>
      <Animated.View
        style={{
          transform: [{ translateY: translateYMonth }],
          zIndex: showWeek ? 0 : 2,
        }}
      >
        <MonthGrid
          selectedDay={selectedDay}
          selectedMonth={selectedMonth}
          onDayPress={onDayPress}
          onMonthChange={(newMonth) => setSelectedMonth(newMonth)}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 25,
    textAlign: "center",
    paddingTop: 15,
    paddingBottom: 5,
    backgroundColor: "#fff",
    zIndex: 3,
  },
  weekdayContainer: {
    flexDirection: "row",
    paddingHorizontal: 10,
    padding: 5,
    backgroundColor: "#fff",
    zIndex: 3,
  },
  weekdayText: {
    fontSize: 16,
    fontWeight: "400",
    flex: 1,
    textAlign: "center",
  },
  friday: {
    color: "blue",
  },
  saturday: {
    color: "red",
  },
  sunday: {
    color: "green",
  },
});
