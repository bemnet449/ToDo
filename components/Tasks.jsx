import React from "react";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { Dimensions } from "react-native"; // Import Dimensions for responsive sizing

import Today from "./TaskScreens/Today";
import Tomorrow from "./TaskScreens/Tomorrow";
import UpComing from "./TaskScreens/UpComing";
import AllTasks from "./TaskScreens/AllTasks";

const { width } = Dimensions.get("window");

const Tab = createMaterialTopTabNavigator();

const getAdaptiveSize = (percentage) => width * (percentage / 100);

export default function Tasks() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          height: getAdaptiveSize(11), // Adjust height as 10% of the screen width for responsiveness
        },
        tabBarLabelStyle: {
          fontSize: getAdaptiveSize(3), // Adjust font size as 4% of the screen width
        },
        tabBarActiveTintColor: "#007bff",
        tabBarInactiveTintColor: "white",
        tabBarIndicatorStyle: {
          backgroundColor: "#007bff",
          height: getAdaptiveSize(0.8), // Adjust indicator height for better visibility
        },
      }}
    >
      <Tab.Screen name="Today" component={Today} />
      <Tab.Screen name="Tomorrow" component={Tomorrow} />
      <Tab.Screen name="Up Coming" component={UpComing} />
      <Tab.Screen name="All Tasks" component={AllTasks} />
    </Tab.Navigator>
  );
}
