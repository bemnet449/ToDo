import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from "react-native";
import Database from "../../Database/Database";

export default function AddCategory({ visible, onClose, onAdd }) {
  const [newCategory, setNewCategory] = useState("");

  const addCategory = () => {
    const categoryTitle = newCategory.trim();
    if (categoryTitle === "") return;
    Database.addCategories(categoryTitle)
      .then(() => {
        onAdd();
        setNewCategory("");
        onClose();
      })
      .catch((error) => {
        console.log("Error adding category: ", error);
      });
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalView}>
          <TextInput
            onChangeText={setNewCategory}
            value={newCategory}
            placeholder="Add list"
            style={styles.modalTextInput}
          />
          <View style={styles.ModalBTNS}>
            <TouchableOpacity
              style={[styles.modalBTN, { borderBottomLeftRadius: 15 }]}
              onPress={onClose}
            >
              <Text style={[styles.modalText, { color: "red" }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalBTN, { borderBottomRightRadius: 15 }]}
              onPress={addCategory}
            >
              <Text style={[styles.modalText, { color: "#007bff" }]}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.2)",
  },
  modalView: {
    width: "80%",
    maxHeight: "70%",
    backgroundColor: "white",
    borderRadius: 20,
    padding: 20,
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
    marginTop: 35,
  },
  modalBTN: {
    flex: 1,
    alignItems: "center",
    padding: 5,
  },
  modalText: {
    fontSize: 20,
  },
  modalTextInput: {
    fontSize: 18,
  },
});
