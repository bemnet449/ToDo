import * as SQLite from "expo-sqlite/legacy";

class Database {
  constructor() {
    this.db = SQLite.openDatabase("TaskDatabase1.db");
    this.enableForeignKeys();
    this.initDB(); // Initialize DB here
  }

  enableForeignKeys = () => {
    this.db.exec(
      [{ sql: "PRAGMA foreign_keys = ON;", args: [] }],
      false,
      () => {
        console.log("Foreign keys turned on");
      }
    );
  };

  initDB = () => {
    this.db.transaction((tx) => {
      tx.executeSql(
        `CREATE TABLE IF NOT EXISTS Categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL UNIQUE
        );`,
        [],
        () => console.log("Table Categories created successfully"),
        (_, error) => console.error("Error creating Categories table:", error)
      );
    });

    this.db.transaction((tx) => {
      tx.executeSql(
        `CREATE TABLE IF NOT EXISTS todoList (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          reminder TEXT,
          category INTEGER,
          notes TEXT,
          created TEXT DEFAULT (datetime('now')),
          completed INTEGER DEFAULT 0,
          FOREIGN KEY (category) REFERENCES Categories(id) ON DELETE SET NULL
        );`,
        [],
        () => console.log("Table todoList created successfully"),
        (_, error) => console.error("Error creating todoList table:", error)
      );
    });

    // Create the Notifications table
    this.db.transaction((tx) => {
      tx.executeSql(
        `CREATE TABLE IF NOT EXISTS Notifications (
          id TEXT PRIMARY KEY, 
          taskId TEXT,
          notificationTime TEXT,
          notificationId TEXT,
          FOREIGN KEY (taskId) REFERENCES todoList(id) ON DELETE CASCADE
        );`,
        [],
        () => console.log("Table Notifications created successfully"),
        (_, error) =>
          console.error("Error creating Notifications table:", error)
      );
    });
  };

  // todoList methods
  addTask = (taskTitle, reminder = "", category = null, notes = "") => {
    const createdAt = new Date();
    const id = `${taskTitle}_${createdAt.toISOString()}`;
    const defaultReminder = new Date();
    if (reminder === "") {
      reminder = new Date(
        defaultReminder.setHours(createdAt.getHours() + 2, 0, 0, 0)
      );
    }

    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          "INSERT INTO todoList (id, title, reminder, category, notes, created, completed) VALUES (?, ?, ?, ?, ?, ?, 0)",
          [
            id,
            taskTitle,
            reminder.toISOString(),
            category,
            notes,
            createdAt.toISOString(),
          ],
          () => {
            console.log("Task added");
            resolve(id);
          },
          (_, error) => {
            console.error("Error adding task:", error);
            reject(error);
          }
        );
      });
    });
  };

  fetchTasks = (filter = "all") => {
    let query =
      "SELECT todoList.*, Categories.title as categoryTitle, " +
      "group_concat(Notifications.notificationTime, ', ') as notificationTimes " +
      "FROM todoList " +
      "LEFT JOIN Categories ON todoList.category = Categories.id " +
      "LEFT JOIN Notifications ON todoList.id = Notifications.taskId";
    let args = [];

    switch (filter) {
      case "today":
        query +=
          " WHERE DATE(strftime('%Y-%m-%d', todoList.reminder, 'localtime')) = DATE('now', 'localtime')";
        break;
      case "tomorrow":
        query +=
          " WHERE DATE(strftime('%Y-%m-%d', todoList.reminder, 'localtime')) = DATE('now', '+1 day', 'localtime')";
        break;
      case "upcoming":
        query +=
          " WHERE DATE(strftime('%Y-%m-%d', todoList.reminder, 'localtime')) > DATE('now', '+1 day', 'localtime') " +
          "AND DATE(strftime('%Y-%m-%d', todoList.reminder, 'localtime')) < DATE('now', '+7 day', 'localtime')";
        break;
      default:
        break;
    }

    query += " GROUP BY todoList.id ORDER BY todoList.reminder ASC";

    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          query,
          args,
          (_, { rows }) => {
            if (rows) {
              const tasks = rows._array.map((task) => {
                if (task.notificationTimes) {
                  try {
                    task.notificationTimes = task.notificationTimes
                      .split(", ")
                      .map((timeString) => {
                        // Add a fallback check for malformed JSON strings
                        try {
                          return JSON.parse(timeString);
                        } catch (parseError) {
                          console.error(
                            "Error parsing notificationTime:",
                            parseError
                          );
                          return null;
                        }
                      })
                      .filter((time) => time !== null); // Filter out nulls from failed parsing
                  } catch (error) {
                    console.error("Error parsing notificationTimes:", error);
                    task.notificationTimes = []; // Fallback if parsing fails
                  }
                }
                return task;
              });

              resolve(tasks);
            } else {
              resolve([]);
            }
          },
          (_, error) => {
            console.error("Error fetching tasks:", error);
            reject(error);
          }
        );
      });
    });
  };

  updateTask = (id, completed) => {
    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          "UPDATE todoList SET completed = ? WHERE id = ?",
          [completed ? 1 : 0, id],
          () => {
            resolve();
          },
          (_, error) => {
            console.error("Error updating task:", error);
            reject(error);
          }
        );
      });
    });
  };

  fullUpdateTask = (id, completed, title, reminder, category, notes) => {
    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          "UPDATE todoList SET completed = ?, title = ?, reminder = ?, category = ?, notes = ? WHERE id = ?",
          [
            completed ? 1 : 0,
            title,
            reminder.toISOString(),
            category,
            notes,
            id,
          ],
          (_, { rowsAffected }) => {
            if (rowsAffected > 0) {
              this.getNotificationIdsByTaskId(id)
                .then((OldNotificationIds) => resolve(OldNotificationIds))
                .catch((_, error) => {
                  console.error("Error updating task:", error);
                  reject(error);
                });
            } else {
              reject(new Error("No rows updated"));
            }
          },
          (_, error) => {
            console.error("Error updating task:", error);
            reject(error);
          }
        );
      });
    });
  };

  deleteTask = (id) => {
    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          "DELETE FROM todoList WHERE id = ?",
          [id],
          () => {
            console.log("Task deleted");
            resolve();
          },
          (_, error) => {
            console.error("Error deleting task:", error);
            reject(error);
          }
        );
      });
    });
  };

  //fetch by categories
  fetchTasksByCategory = (filter = "all") => {
    let query =
      "SELECT todoList.*, Categories.title as categoryTitle, " +
      "group_concat(Notifications.notificationTime, ', ') as notificationTimes " +
      "FROM todoList " +
      "LEFT JOIN Categories ON todoList.category = Categories.id " +
      "LEFT JOIN Notifications ON todoList.id = Notifications.taskId";
    let args = [];

    if (filter !== "all") {
      query += " WHERE todoList.category = ?";
      args = [filter];
    }

    // Add order by clause to sort by reminder date and time
    query += " GROUP BY todoList.id ORDER BY todoList.reminder ASC";

    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          query,
          args,
          (_, { rows }) => {
            if (rows) {
              resolve(rows._array);
            } else {
              console.log("No rows found");
              resolve([]); // Resolve with an empty array if no rows are found
            }
          },
          (_, error) => {
            console.error("Error fetching tasks:", error);
            reject(error);
          }
        );
      });
    });
  };

  //Categories methods
  fetchCategories = (id = "all") => {
    let query = "SELECT * FROM Categories";
    let args = [];
    if (id !== "all") {
      query += " WHERE id = ?";
      args = [id];
    }
    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          query,
          args,
          (_, { rows }) => {
            resolve(rows._array);
          },
          (_, error) => {
            console.log("Error fetching categories: ", error);
            reject(error);
          }
        );
      });
    });
  };

  addCategories = (title) => {
    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          "INSERT INTO Categories (title) VALUES (?)",
          [title],
          () => {
            console.log("Category added successfully");
            resolve();
          },
          (_, error) => {
            console.log("Error adding category: ", error);
            reject(error);
          }
        );
      });
    });
  };

  deleteCategories = (id) => {
    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          "UPDATE todoList SET category = NULL WHERE category = ?",
          [id],
          () => {
            tx.executeSql(
              "DELETE FROM Categories WHERE id = ?",
              [id],
              () => {
                console.log("Category deleted and tasks updated");
                resolve();
              },
              (_, error) => {
                console.log("Error deleting category: ", error);
                reject(error);
              }
            );
          },
          (_, error) => {
            console.log("Error updating tasks to NULL category: ", error);
            reject(error);
          }
        );
      });
    });
  };

  updateCategories = (id, title) => {
    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          "UPDATE Categories SET title = ? WHERE id = ?",
          [title, id],
          () => {
            console.log("Category updated");
            resolve();
          },
          (_, error) => {
            console.log("Error updating category", error);
            reject(error);
          }
        );
      });
    });
  };

  //Calendar methods
  fetchTaskForCalendar = (selectedDay) => {
    let query =
      "SELECT todoList.*, Categories.title as categoryTitle, " +
      "group_concat(Notifications.notificationTime, ', ') as notificationTimes " +
      "FROM todoList " +
      "LEFT JOIN Categories ON todoList.category = Categories.id " +
      "LEFT JOIN Notifications ON todoList.id = Notifications.taskId";
    let args = [selectedDay.toISOString()];
    query +=
      " WHERE DATE(strftime('%Y-%m-%d', todoList.reminder, 'localtime')) = DATE(?, 'localtime') ";
    query += " GROUP BY todoList.id ORDER BY todoList.reminder ASC";

    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          query,
          args,
          (_, { rows }) => {
            resolve(rows._array);
          },
          (err) => reject(err)
        );
      });
    });
  };

  // notification times functions
  updateNotificationID = (taskId, scheduledNotifications) => {
    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          "DELETE FROM Notifications WHERE taskId = ?",
          [taskId],
          () => {
            console.log("Old notifications deleted");

            const insertPromises = scheduledNotifications.map(
              ({ notificationId, notificationTime }, index) => {
                return new Promise((resolveInsert, rejectInsert) => {
                  const notificationRowId = `${taskId}_${index + 1}`;
                  this.db.transaction((tx) => {
                    tx.executeSql(
                      "INSERT INTO Notifications (id, taskId, notificationTime, notificationId) VALUES (?, ?, ?, ?)",
                      [
                        notificationRowId,
                        taskId,
                        JSON.stringify(notificationTime),
                        notificationId,
                      ],
                      () => {
                        console.log(
                          `Notification ${notificationRowId} updated`
                        );
                        resolveInsert(); // Resolve once the insert completes
                      },
                      (_, error) => {
                        console.error("Error updating notification:", error);
                        rejectInsert(error); // Reject if error occurs
                      }
                    );
                  });
                });
              }
            );

            // Wait for all inserts to complete
            Promise.all(insertPromises)
              .then(() => resolve()) // Resolve after all notifications are inserted
              .catch((err) => reject(err)); // Handle errors
          },
          (_, error) => {
            console.error("Error deleting notifications:", error);
            reject(error);
          }
        );
      });
    });
  };

  getNotificationIdsByTaskId = (taskId) => {
    return new Promise((resolve, reject) => {
      this.db.transaction((tx) => {
        tx.executeSql(
          "SELECT notificationId FROM Notifications WHERE taskId = ?",
          [taskId],
          (_, { rows }) => {
            resolve(rows._array); // Return array of notification IDs
          },
          (_, error) => {
            console.error("Error fetching notification IDs:", error);
            reject(error);
          }
        );
      });
    });
  };
}

export default new Database();
