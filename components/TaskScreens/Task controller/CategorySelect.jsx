import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Modal,
  FlatList,
} from "react-native";
import React, { useEffect, useState } from "react";
import Database from "../../Database/Database";
import AddCategory from "./AddCategory";

export default function CategorySelect({ visible, onClose, onSelect }) {
  const [categories, setCategories] = useState([]);
  const [visibleModal, setVisibleModal] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  // Function to load categories from the database
  const loadCategories = () => {
    Database.fetchCategories()
      .then((categories) => {
        setCategories(categories);
      })
      .catch((err) => console.error("Error fetching categories: ", err));
  };

  // Toggle for AddCategory modal
  const toggleModal = () => {
    setVisibleModal(!visibleModal);
  };

  // Function to render each category item
  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        style={styles.categoryItem}
        onPress={() => {
          onSelect({ id: item.id, title: item.title });
          onClose();
        }}
      >
        <Text style={styles.categoryText}>{item.title}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <TouchableOpacity style={styles.modalOverlay} onPress={onClose}>
        <View style={styles.modalView}>
          <FlatList
            data={categories}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            ListEmptyComponent={() => (
              <Text
                style={{
                  fontSize: 16,
                  marginTop: 8,
                  textDecorationLine: "underline",
                }}
              >
                No categories found
              </Text>
            )}
            contentContainerStyle={{ paddingBottom: 1 }}
            scrollEventThrottle={16}
          />
          <TouchableOpacity onPress={toggleModal} style={styles.addIcon}>
            <Text style={{ fontSize: 30, color: "#fff" }}>+</Text>
          </TouchableOpacity>
          <AddCategory
            visible={visibleModal}
            onClose={toggleModal}
            onAdd={loadCategories}
          />
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    width: "100%",
    paddingVertical: 0,
  },
  categoryItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
  categoryText: {
    fontSize: 18,
  },
  addIcon: {
    backgroundColor: "#007bff",
    position: "absolute",
    padding: 8,
    alignItems: "center",
    borderRadius: 50,
    height: 50,
    width: 50,
    right: 0,
    bottom: 0,
    margin: 10,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  modalView: {
    width: "80%",
    maxHeight: "70%",
    backgroundColor: "white",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});
