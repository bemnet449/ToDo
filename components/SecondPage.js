import React from "react";
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Dimensions } from "react-native"; // Import Dimensions for screen size calculations

import HomeScreen from "./HomeScreen";
import Tasks from "./Tasks";
import CalendarHome from "./CalendarScreens/CalendarHome";
import TasksByCategory from "./TaskScreens/TasksByCategory";

const { width, height } = Dimensions.get("window");

export default function SecondPage() {
  const Stack = createNativeStackNavigator();

  // Custom dark theme for navigation
  const darkTheme = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      background: "#000", // Black background
      card: "#1a1a1a", // Darker color for header
      text: "#ffffff", // White text for header title
    },
  };

  // Create a function to calculate adaptive padding and margin based on screen size
  const getAdaptiveSize = (percentage) => width * (percentage / 100);

  return (
    <NavigationContainer theme={darkTheme}>
      <Stack.Navigator>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{
            headerTitleAlign: "center",
            headerTitle: "Just To Do",
            headerStyle: {
              backgroundColor: "#000000", // Dark header background
              paddingVertical: getAdaptiveSize(1), // Responsive vertical padding
            },
            headerTitleStyle: {
              color: "#ffffff", // White header title
              fontSize: getAdaptiveSize(5), // Font size as 5% of screen width
            },
          }}
        />
        <Stack.Screen
          name="Tasks"
          component={Tasks}
          options={{
            headerTitleAlign: "center",
            headerTitle: "Tasks",
            headerStyle: {
              backgroundColor: "#000000",
              paddingVertical: getAdaptiveSize(1),
            },
            headerTitleStyle: {
              color: "#ffffff",
              fontSize: getAdaptiveSize(5),
            },
          }}
        />
        <Stack.Screen
          name="Calendar"
          component={CalendarHome}
          options={{
            headerTitleAlign: "center",
            headerTitle: "Calendar",
            headerStyle: {
              backgroundColor: "#000000",
              paddingVertical: getAdaptiveSize(1),
            },
            headerTitleStyle: {
              color: "#ffffff",
              fontSize: getAdaptiveSize(5),
            },
          }}
        />
        <Stack.Screen
          name="CategoryTasks"
          component={TasksByCategory}
          options={{
            headerTitleAlign: "center",
            headerTitle: "Categorized Tasks",
            headerStyle: {
              backgroundColor: "#000000",
              paddingVertical: getAdaptiveSize(1),
            },
            headerTitleStyle: {
              color: "#ffffff",
              fontSize: getAdaptiveSize(5),
            },
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
