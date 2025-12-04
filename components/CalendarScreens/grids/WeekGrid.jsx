import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Dimensions,
  TouchableOpacity,
  Animated,
} from "react-native";

export default function WeekGrid({
  selectedDay,
  selectedMonth,
  onDayPress,
  onMonthChange,
}) {
  const scrollViewRef = useRef();
  const scrollX = useRef(new Animated.Value(0)).current;
  const viewWidth = Dimensions.get("window").width;

  const initializeWeeks = (selectedDay) => {
    const generateWeek = (startDate) => {
      const week = [];
      for (let i = 0; i < 7; i++) {
        const date = new Date(
          startDate.getFullYear(),
          startDate.getMonth(),
          startDate.getDate() + i
        );
        week.push({
          day: date.getDate(),
          date: date,
          dayOfTheWeek: date.getDay(),
          isInCurrentMonth: date.getMonth() === selectedDay.getMonth(),
        });
      }
      return week;
    };

    const currentWeekStart = new Date(
      selectedDay.getFullYear(),
      selectedDay.getMonth(),
      selectedDay.getDate() - selectedDay.getDay()
    );

    const previousWeekStart = new Date(
      currentWeekStart.getFullYear(),
      currentWeekStart.getMonth(),
      currentWeekStart.getDate() - 7
    );

    const nextWeekStart = new Date(
      currentWeekStart.getFullYear(),
      currentWeekStart.getMonth(),
      currentWeekStart.getDate() + 7
    );

    return [
      generateWeek(previousWeekStart),
      generateWeek(currentWeekStart),
      generateWeek(nextWeekStart),
    ];
  };

  const [weeks, setWeeks] = useState(() => initializeWeeks(selectedDay));

  useEffect(() => {
    setWeeks(initializeWeeks(selectedDay));
    // Scroll to the middle week (current week) when the component mounts or when selectedDay changes
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ x: viewWidth, animated: false });
    }
  }, [selectedDay]);

  const handleMomentumScrollEnd = (e) => {
    const { contentOffset } = e.nativeEvent;
    const newPageIndex = Math.round(contentOffset.x / viewWidth);

    if (newPageIndex === 1) return; // The middle week is the current week

    const direction = newPageIndex === 0 ? -1 : 1;
    const newSelectedDay = new Date(
      selectedDay.setDate(selectedDay.getDate() + 7 * direction)
    );

    // Check if the new selected day is still within the same month
    const newMonth = new Date(
      newSelectedDay.getFullYear(),
      newSelectedDay.getMonth(),
      1
    );

    if (newSelectedDay.getMonth() !== selectedMonth.getMonth()) {
      onMonthChange(newMonth);
    }

    const updatedWeeks = initializeWeeks(newSelectedDay);
    setWeeks(updatedWeeks);

    // Reset the scroll position to the middle week
    scrollViewRef.current.scrollTo({ x: viewWidth, animated: false });
  };

  const handleDayPress = (date, isInCurrentMonth) => {
    if (isInCurrentMonth) {
      onDayPress(date);
    } else {
      // Call onMonthChange to update the month in the parent component
      const newMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      onMonthChange(newMonth);
      onDayPress(date);
      setWeeks(initializeWeeks(date));

      scrollViewRef.current.scrollTo({ x: viewWidth, animated: false });
    }
  };

  const renderCalendarDay = ({ item }) => {
    const isToday =
      item.date && item.date.toDateString() === new Date().toDateString();
    const isSelectedDay =
      item.date && item.date.toDateString() === selectedDay.toDateString();
    const isWeekend = item.date && item.dayOfTheWeek === 0;
    const isFriday = item.date && item.dayOfTheWeek === 5;
    const isSaturday = item.date && item.dayOfTheWeek === 6;

    return (
      <TouchableOpacity
        style={[
          styles.calendarDay,
          isToday ? styles.todayHighlight : null,
          isSelectedDay ? styles.selectedDayHighlight : null,
          !item.isInCurrentMonth ? styles.fillerDay : null,
        ]}
        onPress={() =>
          item.date && handleDayPress(item.date, item.isInCurrentMonth)
        }
      >
        <Text
          style={[
            styles.dayText,
            isWeekend ? { color: "green" } : null,
            isFriday ? { color: "blue" } : null,
            isSaturday ? { color: "red" } : null,
            isSelectedDay ? { color: "white" } : null,
          ]}
        >
          {item.day || ""}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Animated.ScrollView
        horizontal
        pagingEnabled
        onMomentumScrollEnd={handleMomentumScrollEnd}
        ref={scrollViewRef}
        contentOffset={{ x: viewWidth }}
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: true }
        )}
      >
        {weeks.map((week, index) => (
          <View key={index} style={styles.weekContainer}>
            <FlatList
              data={week}
              renderItem={renderCalendarDay}
              keyExtractor={(item, i) => i.toString()}
              numColumns={7}
              scrollEnabled={false}
            />
          </View>
        ))}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
  },
  weekContainer: {
    width: Dimensions.get("window").width,
    flex: 1,
    flexDirection: "row",
    paddingHorizontal: 10,
  },
  calendarDay: {
    flex: 1,
    margin: 1,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderRadius: 5,
  },
  dayText: {
    fontSize: 16,
  },
  todayHighlight: {
    flex: 0,
    width: Dimensions.get("window").width / 7.7,
    borderWidth: 2,
    borderColor: "#007bff",
  },
  selectedDayHighlight: {
    backgroundColor: "#007bff",
  },
  fillerDay: {
    backgroundColor: "#f0f0f0",
  },
});
