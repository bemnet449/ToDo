import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
  Dimensions,
} from "react-native";
import React, { useState, useEffect } from "react";
import { Entypo, FontAwesome6, Ionicons } from "@expo/vector-icons";

import Database from "./Database/Database";
import AddCategory from "./TaskScreens/Task controller/AddCategory";

const { width, height } = Dimensions.get("window");

export default function HomeScreen({ navigation }) {
  const [categories, setCategories] = useState([]);
  const [visibleModal, setVisibleModal] = useState(false);
  const [visibleEditModal, setVisibleEditModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [updatedTitle, setUpdatedTitle] = useState("");

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = () => {
    Database.fetchCategories()
      .then((categories) => setCategories(categories))
      .catch((err) => console.error("Error fetching categories: ", err));
  };

  const editCategory = () => {
    if (!selectedCategory) return;
    Database.updateCategories(selectedCategory.id, updatedTitle)
      .then(() => {
        console.log("Category updated successfully");
        setSelectedCategory(null);
        closeEditModal();
        loadCategories();
      })
      .catch((err) => console.log("Error updating category: ", err));
  };

  const deleteCategory = () => {
    if (!selectedCategory) return;
    Database.deleteCategories(selectedCategory.id)
      .then(() => {
        console.log("Category deleted successfully");
        setSelectedCategory(null);
        closeEditModal();
        loadCategories();
      })
      .catch((err) => console.log("Error deleting category: ", err));
  };

  const toggleModal = () => {
    setVisibleModal(!visibleModal);
  };

  const handleLongPress = (category) => {
    setSelectedCategory(category);
    setUpdatedTitle(category.title);
    setVisibleEditModal(true);
  };

  const closeEditModal = () => {
    setVisibleEditModal(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity
        style={[styles.navigator, { height: height * 0.12 }]} // Height as 12% of screen height
        onPress={() => navigation.navigate("Tasks")}
      >
        <FontAwesome6
          style={styles.title}
          name="list-check"
          size={24}
          color="white"
        />
        <Text style={styles.title}>Tasks</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.navigator, { height: height * 0.12 }]}
        onPress={() => navigation.navigate("Calendar")}
      >
        <Ionicons
          style={styles.title}
          name="calendar-number-outline"
          size={24}
          color="white"
        />
        <Text style={styles.title}>Calendar</Text>
      </TouchableOpacity>
      <Text style={styles.myList}>My Lists</Text>
      {categories.map((cate) => (
        <TouchableOpacity
          key={cate.id}
          style={styles.navigator}
          onPress={() => {
            navigation.navigate("CategoryTasks", cate);
          }}
          onLongPress={() => handleLongPress(cate)}
        >
          <Text style={styles.title}>{cate.title}</Text>
        </TouchableOpacity>
      ))}
      <TouchableOpacity style={styles.navigator} onPress={toggleModal}>
        <Entypo
          style={[
            styles.title,
            { fontSize: 40, color: "rgba(255,255,255,0.5)" },
          ]}
          name="add-to-list"
          size={24}
          color="white"
        />
        <AddCategory
          visible={visibleModal}
          onClose={toggleModal}
          onAdd={loadCategories}
        />
      </TouchableOpacity>
      <Modal
        animationType="fade"
        transparent={true}
        visible={visibleEditModal}
        onRequestClose={closeEditModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalView}>
            {selectedCategory && (
              <>
                <Text style={styles.modalTitle}>Edit Category</Text>
                <TextInput
                  onChangeText={setUpdatedTitle}
                  value={updatedTitle}
                  style={styles.modalTextInput}
                  placeholderTextColor="gray"
                />
                <View style={styles.ModalBTNS}>
                  <TouchableOpacity
                    style={[styles.modalBTN, { borderBottomLeftRadius: 15 }]}
                    onPress={closeEditModal}
                  >
                    <Text style={[styles.modalText, { color: "red" }]}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.modalBTN}
                    onPress={deleteCategory}
                  >
                    <Text style={[styles.modalText, { color: "red" }]}>
                      Delete
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalBTN, { borderBottomRightRadius: 15 }]}
                    onPress={editCategory}
                  >
                    <Text style={[styles.modalText, { color: "#007bff" }]}>
                      Edit
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#000000", // Dark background color
    padding: width * 0.08, // Padding as 8% of screen width
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: height * 0.04, // Gap as 4% of screen height
    minHeight: height * 0.95, // Minimum height as 95% of screen height
  },
  navigator: {
    height: height * 0.12, // Height as 12% of screen height
    width: width * 0.4, // Width as 40% of screen width
    backgroundColor: "#1e1e1e", // Dark card background
    borderRadius: 35,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "black",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.9,
    shadowRadius: 4,
    elevation: 5,
  },
  title: {
    fontSize: width * 0.05, // Font size as 5% of screen width
    color: "white", // Text color
  },
  myList: {
    marginBottom: 0,
    color: "white", // Text color
    width: width * 0.7, // Width as 70% of screen width
    fontSize: width * 0.08, // Font size as 8% of screen width
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.7)", // Darker overlay background
  },
  modalView: {
    width: "80%", // Relative to the parent container
    maxHeight: "70%", // Max height as 70% of parent container
    backgroundColor: "#1f1f1f", // Dark modal background
    borderRadius: 20,
    padding: width * 0.04, // Padding as 4% of screen width
    paddingBottom: 10,
    paddingHorizontal: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  ModalBTNS: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: height * 0.01, // Margin as 5% of screen height
  },
  modalBTN: {
    flex: 1,
    alignItems: "center",
    padding: height * 0.015, // Padding as 1.5% of screen height
  },
  modalText: {
    fontSize: width * 0.05, // Font size as 5% of screen width
    color: "black", // Button text color
  },
  modalTitle: {
    fontSize: width * 0.04, // Font size as 4% of screen width
    color: "gray", // Modal title color
  },
  modalTextInput: {
    paddingTop: height * 0.015, // Padding as 1.5% of screen height
    fontSize: width * 0.055, // Font size as 4.5% of screen width
    color: "white", // Input text color
    borderBottomWidth: 1,
    borderBottomColor: "gray",
  },
});
