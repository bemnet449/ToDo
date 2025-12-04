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

// Add Animated imports
export default function MonthGrid({
  selectedDay,
  selectedMonth,
  onDayPress,
  onMonthChange,
}) {
  const [currentMonth, setCurrentMonth] = useState(selectedMonth);
  const [months, setMonths] = useState([
    new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() - 1, 1),
    selectedMonth,
    new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1, 1),
  ]);
  const scrollViewRef = useRef();
  const scrollX = useRef(new Animated.Value(0)).current; // Animated value for horizontal scrolling
  const viewWidth = Dimensions.get("window").width;

  useEffect(() => {
    prevMonth = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() - 1,
      1
    );
    nextMonth = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + 1,
      1
    );
    setMonths([prevMonth, selectedMonth, nextMonth]);

    // Reset the scroll position immediately without flicker
    scrollViewRef.current.scrollTo({ x: viewWidth, animated: false });
  }, [selectedDay, selectedMonth]);

  // Calculate Number of Weeks
  const calculateNumberOfWeeks = (month) => {
    const firstDayOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
    const lastDayOfMonth = new Date(
      month.getFullYear(),
      month.getMonth() + 1,
      0
    );
    const startDayOfWeek = firstDayOfMonth.getDay();
    const totalDays = lastDayOfMonth.getDate();
    const totalGridSlots = startDayOfWeek + totalDays;

    return Math.ceil(totalGridSlots / 7); // Number of weeks
  };

  // Generate Calendar Days
  const generateCalendarDays = (month) => {
    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const firstDayOfMonth = new Date(year, monthIndex, 1);
    const lastDayOfMonth = new Date(year, monthIndex + 1, 0);
    const daysInMonth = lastDayOfMonth.getDate();

    const daysArray = [];
    const startDayOfWeek = firstDayOfMonth.getDay();
    for (let i = startDayOfWeek; i > 0; i--) {
      const day = new Date(year, monthIndex, -i + 1);
      daysArray.push({
        day: day.getDate(),
        date: day,
        dayOfTheWeek: day.getDay(),
        isInCurrentMonth: false,
      });
    }

    for (let i = 1; i <= daysInMonth; i++) {
      const day = new Date(year, monthIndex, i);
      daysArray.push({
        day: i,
        date: day,
        dayOfTheWeek: day.getDay(),
        isInCurrentMonth: true,
      });
    }

    const endDayOfWeek = lastDayOfMonth.getDay();
    for (let i = 1; i < 7 - endDayOfWeek; i++) {
      const day = new Date(year, monthIndex + 1, i);
      daysArray.push({
        day: i,
        date: day,
        dayOfTheWeek: day.getDay(),
        isInCurrentMonth: false,
      });
    }

    return daysArray;
  };

  const handleMomentumScrollEnd = (e) => {
    const { contentOffset } = e.nativeEvent;
    const newPageIndex = Math.round(contentOffset.x / viewWidth);

    let newMonth;
    if (newPageIndex === 0) {
      newMonth = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth() - 1,
        1
      );
      setMonths([
        new Date(newMonth.getFullYear(), newMonth.getMonth() - 1, 1),
        newMonth,
        currentMonth,
      ]);
    } else if (newPageIndex === 2) {
      newMonth = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth() + 1,
        1
      );
      setMonths([
        currentMonth,
        newMonth,
        new Date(newMonth.getFullYear(), newMonth.getMonth() + 1, 1),
      ]);
    }

    if (newMonth) {
      setCurrentMonth(newMonth);
      onMonthChange(newMonth);

      // Set the selected date to the 1st of the new month
      onDayPress(newMonth);

      // Reset the scroll position immediately without flicker
      scrollViewRef.current.scrollTo({ x: viewWidth, animated: false });
    }
  };

  const handleDayPress = (date, isInCurrentMonth) => {
    if (isInCurrentMonth) {
      onDayPress(date);
    } else {
      const newMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      setCurrentMonth(newMonth);
      onMonthChange(newMonth);
      onDayPress(date);

      // Adjust the month scroll accordingly
      setMonths([
        new Date(newMonth.getFullYear(), newMonth.getMonth() - 1, 1),
        newMonth,
        new Date(newMonth.getFullYear(), newMonth.getMonth() + 1, 1),
      ]);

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

    const numberOfWeeks = calculateNumberOfWeeks(currentMonth);
    const dayHeight = numberOfWeeks === 6 ? 42 : 50;

    return (
      <TouchableOpacity
        style={[
          styles.calendarDay,
          { height: dayHeight },
          isToday ? styles.todayHighlight : null,
          isSelectedDay ? styles.selectedDayHighlight : null,
          !item.isInCurrentMonth ? styles.fillerDay : null,
        ]}
        onPress={() => handleDayPress(item.date, item.isInCurrentMonth)}
      >
        <Text
          style={[
            styles.dayText,
            isWeekend ? { color: "green" } : null,
            isFriday ? { color: "blue" } : null,
            isSaturday ? { color: "red" } : null,
            isSelectedDay ? { color: "white" } : null,
            !item.isInCurrentMonth ? { opacity: 0.5 } : null,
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
        {months.map((month, index) => (
          <View key={index} style={styles.monthContainer}>
            <FlatList
              data={generateCalendarDays(month)}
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
    minHeight: Dimensions.get("window").height * 0.34,
  },
  monthContainer: {
    width: Dimensions.get("window").width,
    flex: 1,
    paddingHorizontal: 10,
    justifyContent: "flex-start",
  },
  calendarDay: {
    flex: 1,
    margin: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderRadius: 5,
  },
  fillerDay: {
    borderColor: "#rgba(0,0,0,0.2)",
    backgroundColor: "#f0f0f0",
  },
  dayText: {
    fontSize: 16,
  },
  todayHighlight: {
    borderWidth: 2,
    borderColor: "#007bff",
  },
  selectedDayHighlight: {
    backgroundColor: "#007bff",
  },
});
