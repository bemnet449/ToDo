import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import React, { useState, useEffect } from "react";
import CheckBox from "expo-checkbox";
import Feather from "@expo/vector-icons/Feather";

export default function NotificationComp({
  notificationTimes,
  onChangeNotificationTimes,
  resetNotificationState,
}) {
  const [showOptions, setShowOptions] = useState(false);

  // Predefined notification times
  const predefinedOptions = [
    { num: 10, opt: "minutes" },
    { num: 1, opt: "hours" },
    { num: 1, opt: "days" },
  ];

  // Separate predefined and custom times
  const [selectedOptions, setSelectedOptions] = useState(
    notificationTimes.filter((time) =>
      predefinedOptions.some(
        (opt) => opt.num === time.num && opt.opt === time.opt
      )
    )
  );

  const [customNotificationTimes, setCustomNotificationTimes] = useState(
    notificationTimes.filter(
      (time) =>
        !predefinedOptions.some(
          (opt) => opt.num === time.num && opt.opt === time.opt
        )
    )
  );

  const [customNumber, setCustomNumber] = useState("5");
  const [customUnit, setCustomUnit] = useState("minutes");
  const [showCustomPickerIndex, setShowCustomPickerIndex] = useState(null);

  const timeUnits = ["minutes", "hours", "days", "weeks"];

  const handleCheckboxChange = (option) => {
    setSelectedOptions((prevOptions) => {
      const exists = prevOptions.some(
        (time) => time.num === option.num && time.opt === option.opt
      );
      if (exists) {
        return prevOptions.filter(
          (time) => !(time.num === option.num && time.opt === option.opt)
        );
      } else {
        return [...prevOptions, option];
      }
    });
  };

  const handleAddCustomTime = () => {
    const defaultCustomTime = { num: 5, opt: "minutes" }; // Default custom time
    setCustomNotificationTimes((prevTimes) => [
      ...prevTimes,
      { ...defaultCustomTime, isChecked: true },
    ]);
    setShowCustomPickerIndex(customNotificationTimes.length); // Show picker for the newly added custom time
  };

  const handleCustomTimeChange = (index) => {
    setCustomNotificationTimes((prevTimes) =>
      prevTimes.map((item, i) =>
        i === index ? { ...item, isChecked: !item.isChecked } : item
      )
    );
  };

  const handleCustomTimeUpdate = (index, number, unit) => {
    const updatedTime = { num: number, opt: unit };
    setCustomNotificationTimes((prevTimes) =>
      prevTimes.map((item, i) =>
        i === index ? { ...item, ...updatedTime } : item
      )
    );
  };

  // Reset notification times if the parent triggers a reset
  useEffect(() => {
    if (resetNotificationState) {
      setSelectedOptions(notificationTimes); // Reset to default 10 minutes
      setCustomNotificationTimes([]);
    }
  }, [resetNotificationState]);

  // Update the parent component when selectedOptions or customNotificationTimes change
  useEffect(() => {
    const combinedNotificationTimes = [
      ...selectedOptions,
      ...customNotificationTimes.filter((item) => item.isChecked),
    ];

    // Only call onChangeNotificationTimes if the combined notification times are different
    if (
      JSON.stringify(combinedNotificationTimes) !==
      JSON.stringify(notificationTimes)
    ) {
      onChangeNotificationTimes(combinedNotificationTimes);
    }
  }, [selectedOptions, customNotificationTimes]);

  const getMaxValueForUnit = (unit) => {
    switch (unit) {
      case "minutes":
        return 60; // Max 60 minutes
      case "hours":
        return 24; // Max 24 hours
      case "days":
        return 31; // Max 31 days
      case "weeks":
        return 4; // Max 4 weeks (equivalent to 1 month)
      default:
        return 60;
    }
  };

  const renderSelectedNotifications = () => {
    const selected = [
      ...selectedOptions.map((opt) => `${opt.num} ${opt.opt}`),
      ...customNotificationTimes
        .filter((item) => item.isChecked)
        .map((item) => `${item.num} ${item.opt}`),
    ];
    const notificationText = selected.join(", ");
    return notificationText.length > 0 ? (
      <Text style={styles.selectedText} numberOfLines={1} ellipsizeMode="tail">
        {notificationText}
      </Text>
    ) : (
      <Text style={styles.selectedText}>No notifications selected</Text>
    );
  };

  const renderNotificationOptions = () => {
    if (!showOptions) return null;

    return (
      <View style={styles.optionsContainer}>
        {/* Predefined Options */}
        {predefinedOptions.map((option) => (
          <View key={`${option.num}-${option.opt}`} style={styles.optionRow}>
            <CheckBox
              value={selectedOptions.some(
                (opt) => opt.num === option.num && opt.opt === option.opt
              )}
              onValueChange={() => handleCheckboxChange(option)}
              style={styles.checkBox}
            />
            <Text style={styles.optionText}>
              {`${option.num} ${option.opt}`}
            </Text>
          </View>
        ))}

        {/* Render custom times passed from props */}
        {customNotificationTimes.map((item, index) => (
          <View key={index}>
            <View style={styles.optionRow}>
              <CheckBox
                value={item.isChecked}
                onValueChange={() => handleCustomTimeChange(index)}
                style={styles.checkBox}
              />
              <Text style={styles.optionText}>{`${item.num} ${item.opt}`}</Text>
            </View>
            {showCustomPickerIndex === index && (
              <View style={styles.customPickerContainer}>
                <ScrollView style={styles.pickerScroll}>
                  {Array.from(
                    { length: getMaxValueForUnit(customUnit) },
                    (_, i) => i + 1
                  ).map((num) => (
                    <Text
                      key={num}
                      style={[
                        styles.wheelPickerItem,
                        num.toString() === customNumber
                          ? styles.selectedItem
                          : styles.unselectedItem,
                      ]}
                      onPress={() => {
                        setCustomNumber(num.toString());
                        handleCustomTimeUpdate(
                          index,
                          num.toString(),
                          customUnit
                        );
                      }}
                    >
                      {num}
                    </Text>
                  ))}
                </ScrollView>
                {/* Time units */}
                <ScrollView style={styles.pickerScroll}>
                  {timeUnits.map((unit) => (
                    <Text
                      key={unit}
                      style={[
                        styles.wheelPickerItem,
                        unit === customUnit
                          ? styles.selectedItem
                          : styles.unselectedItem,
                      ]}
                      onPress={() => {
                        setCustomUnit(unit);
                        handleCustomTimeUpdate(index, customNumber, unit);
                      }}
                    >
                      {unit}
                    </Text>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>
        ))}

        {/* Add Custom Time Button */}
        <TouchableOpacity
          style={styles.optionRow}
          onPress={handleAddCustomTime}
        >
          <Feather name="plus-circle" size={24} color="black" />
          <Text style={styles.optionText}>Add Custom Time</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.input}>
      <TouchableOpacity
        style={{ justifyContent: "space-between", flexDirection: "row" }}
        onPress={() => setShowOptions(!showOptions)}
      >
        <Feather name="bell" size={24} color="black" />
        {renderSelectedNotifications()}
        <Feather
          style={styles.chevronButton}
          name={showOptions ? "chevron-up" : "chevron-down"}
          size={24}
          color="black"
        />
      </TouchableOpacity>
      {renderNotificationOptions()}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 20,
    borderRadius: 5,
    marginBottom: 5,
  },
  optionsContainer: {
    paddingVertical: 10,
    paddingBottom: 5,
    marginHorizontal: 25,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 5,
  },
  checkBox: {
    marginRight: 10,
    marginLeft: 5,
  },
  optionText: {
    fontSize: 17,
    marginLeft: 10,
  },
  selectedText: {
    flex: 1,
    marginHorizontal: 10,
    fontSize: 18,
    color: "#333",
  },
  chevronButton: {
    alignSelf: "center",
  },
  customPickerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  wheelPicker: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  pickerScroll: {
    flex: 1,
    height: 150,
  },
  wheelPickerItem: {
    textAlign: "center",
    paddingVertical: 10,
    fontSize: 24,
  },
  selectedItem: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#000",
  },
  unselectedItem: {
    color: "#aaa",
  },
});
