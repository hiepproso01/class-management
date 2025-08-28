const express = require("express");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");
const admin = require("firebase-admin");
const cors = require("cors");

dotenv.config();

const app = express();

const http = require("http").createServer(app);
const { Server } = require("socket.io");
const io = new Server(http, { cors: { origin: "*" } });

// io.on("connection", (socket) => {
//   console.log("User connected:", socket.id);
//   socket.on("join", (userId) => {
//     socket.join(userId);
//     console.log(`${userId} joined room`);
//   });

//   socket.on("send_message", async (msg) => {
//     try {
//       const messageToSave = {
//         ...msg,
//         createdAt: admin.firestore.Timestamp.now(),
//       };
//       await db.collection("messages").add(messageToSave);
//       io.to(msg.to).emit("receive_message", messageToSave);
//       io.to(msg.from).emit("receive_message", messageToSave);
//     } catch (err) {
//       console.error("Error saving message:", err);
//     }
//   });

//   socket.on("disconnect", () => {
//     console.log("User disconnected:", socket.id);
//   });
// });
const getUserKey = (phoneNumber, email) => {
  if (phoneNumber) {
    return phoneNumber;
  } else if (email) {
    return email;
  }
}
admin.initializeApp({
  credential: admin.credential.cert("./serviceAccountKey.json"),
});
const db = admin.firestore();

app.use(cors())
app.use(bodyParser.json());

app.post("/createAccessCode", async (req, res) => {
  const { phoneNumber,email} = req.body;
  const userKey = getUserKey(phoneNumber, email);
  if (!userKey) {
    return res.status(400).json({ error: "Missing phoneNumber or Email" });
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();

  try {
    await db.collection("otps").doc(userKey).set({
      code,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      expiresIn: 300, 
    });
    res.json({ success: true, otp: code });
  } catch (err) {
    console.error("Error creating OTP:", err);
    res.status(500).json({ error: "Failed to create OTP" });
  }
});

app.post("/verifyAccessCode", async (req, res) => {
  const { phoneNumber,email, code } = req.body;
  const userKey = getUserKey(phoneNumber, email);
  if (!userKey || !code) {
    return res.status(400).json({ error: "Missing phoneNumber or code" });
  }

  try {
    const doc = await db.collection("otps").doc(userKey).get();
    if (!doc.exists) {
      return res.status(404).json({ error: "OTP not found" });
    }

    const data = doc.data();
    const now = new Date();

    if (data.createdAt.toDate().getTime() + data.expiresIn * 1000 < now.getTime()) {
      return res.status(400).json({ error: "OTP expired" });
    }

    if (data.code !== code) {
      return res.status(400).json({ error: "Invalid OTP" });
    }
    let userType = "instructor";
    const userDoc = await db.collection("users").doc(userKey).get();
    if (userDoc.exists) {
      const userData = userDoc.data();
      userType = userData?.userType || "instructor";
    }
    res.json({ success: true, message: "OTP verified!", userType });
  } catch (err) {
    console.error("Error verifying OTP:", err);
    res.status(500).json({ error: "Failed to verify OTP" });
  }
});


app.post("/validateAccessCode", async (req, res) => {
  const { phoneNumber,email, accessCode } = req.body;

  if (!phoneNumber || !email || !accessCode) {
    return res.status(400).json({ error: "Missing phoneNumber, email or accessCode" });
  }
  const userKey = getUserKey(phoneNumber, email);

  try {
    const docRef = db.collection("otps").doc(userKey);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: "OTP not found" });
    }

    const data = doc.data();
    const now = new Date();

    if (data.createdAt.toDate().getTime() + data.expiresIn * 1000 < now.getTime()) {
      return res.status(400).json({ error: "OTP expired" });
    }
    if (data.code !== accessCode) {
      return res.status(400).json({ error: "Invalid OTP" });
    }
    let userType = "instructor";
    const userDoc = await db.collection("users").doc(userKey).get();
    if (userDoc.exists) {
      const userData = userDoc.data();
      userType = userData?.type || "instructor";
    }
    await docRef.delete();
    return res.json({
      success: true,
      message: "OTP verified successfully",
      userType,
    });
  } catch (err) {
    console.error("Error validating OTP:", err);
    return res.status(500).json({ error: "Failed to validate OTP" });
  }
});

app.post("/addStudent", async (req, res) => {
  const { name, phone, email } = req.body;
  if (!name || !phone || !email) {
    return res.status(400).json({ error: "Missing name, phone or email" });
  }

  try {
    await db.collection("users").doc(phone).set({
      name,
      phoneNumber: phone,
      email,
      userType: "student",
      lessons: [],
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    res.json({ success: true, message: "Student added successfully" });
  } catch (err) {
    console.error("Error adding student:", err);
    res.status(500).json({ error: "Failed to add student" });
  }
});

app.get("/students", async (req,res) => {
  try {
    const snapshot = await db.collection("users").where("userType", "==", "student").get();
    const students = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      students.push({
        id: doc.id,
        name: data.name,
        phoneNumber: data.phoneNumber,
        email: data.email,
        createdAt: data.createdAt,
      });
    });
    res.json({ success: true, students });
  } catch (err) {
    console.error("Error fetching students:", err);
    res.status(500).json({ error: "Failed to fetch students" });
  }
});

app.get("/student/:phone", async (req, res) => {
  const { phone } = req.params;
  try {
    const userDoc = await db.collection("users").doc(phone).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: "Student not found" });
    }
    const student = userDoc.data();

    const lessonsSnapshot = await db.collection("lessons").where("assignedTo", "==", phone).get();
    const lessons = [];
    lessonsSnapshot.forEach(doc => {
      lessons.push({ id: doc.id, ...doc.data() });
    });

    res.json({
      success: true,
      student: {
        id: userDoc.id,
        ...student,
      },
      lessons,
    });
  } catch (err) {
    console.error("Error fetching student profile:", err);
    res.status(500).json({ error: "Failed to fetch student profile" });
  }
});

app.put("/editStudent/:phone", async (req, res) => {
  const { phone } = req.params;
  const { name, email } = req.body;

  if (!name && !email) {
    return res.status(400).json({ error: "Missing data to update" });
  }

  try {
    const userRef = db.collection("users").doc(phone);
    const userDoc = await userRef.get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: "Student not found" });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;

    await userRef.update(updateData);

    res.json({ success: true, message: "Student updated successfully" });
  } catch (err) {
    console.error("Error updating student:", err);
    res.status(500).json({ error: "Failed to update student" });
  }
});

app.delete("/student/:phone", async (req, res) => {
  const { phone } = req.params;
  try {
    const userRef = db.collection("users").doc(phone);
    const userDoc = await userRef.get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: "Student not found" });
    }
    await userRef.delete();
    res.json({ success: true, message: "Student deleted successfully" });
  } catch (err) {
    console.error("Error deleting student:", err);
    res.status(500).json({ error: "Failed to delete student" });
  }
});

app.post("/assignLesson", async (req, res) => {
  const { studentPhones, title, description } = req.body;
  if (!studentPhones || !Array.isArray(studentPhones) || !title || !description) {
    return res.status(400).json({ error: "Missing params" });
  }

  try {
    const lessonData = {
      title,
      description,
      status: "Pending",
      assignedAt: new Date(),
    };
    const batch = db.batch();
    studentPhones.forEach(phone => {
      const userRef = db.collection("users").doc(phone);
      batch.update(userRef, {
        lessons: admin.firestore.FieldValue.arrayUnion(lessonData),
      },
      { merge: true }
    );
    });
    await batch.commit();
    res.json({ success: true, message: "Lesson assigned successfully" });
  } catch (err) {
    console.error("Error assigning lesson:", err);
    res.status(500).json({ error: "Failed to assign lesson" });
  }
});

app.get("/lessons", async (req, res) => {
  try {
    const usersSnapshot = await db.collection("users").where("userType", "==", "student").get();
    const lessons = [];
    usersSnapshot.forEach(doc => {
      const user = doc.data();
      const studentName = user.name || "";
      const studentPhone = user.phoneNumber || "";
      (user.lessons || []).forEach((lesson, idx) => {
        lessons.push({
          key: `${doc.id}_${idx}`,
          title: lesson.title,
          description: lesson.description,
          status: lesson.status === "Done" ? "Done" : "Pending",
          assignedAt: lesson.assignedAt && lesson.assignedAt.toDate ? lesson.assignedAt.toDate() : lesson.assignedAt,
          studentName,
          studentPhone,
        });
      });
    });
    res.json({ success: true, lessons });
  } catch (err) {
    console.error("Error fetching lessons:", err);
    res.status(500).json({ error: "Failed to fetch lessons" });
  }
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);
  socket.on("join", (userId) => {
    socket.join(userId);
    console.log(`${userId} joined room`);
  });

  socket.on("send_message", async (msg) => {
    try {
      await db.collection("messages").add(msg);
      io.to(msg.to).emit("receive_message", msg);
      io.to(msg.from).emit("receive_message", msg);
    } catch (err) {
      console.error("Error saving message:", err);
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

app.get("/messages", async (req, res) => {
  const { user1, user2 } = req.query;
  if (!user1 || !user2) {
    return res.status(400).json({ error: "Missing params" });
  }

  try {
    const snapshot1 = await db.collection("messages")
      .where("from", "==", user1)
      .where("to", "==", user2)
      .orderBy("createdAt")
      .get();

    const snapshot2 = await db.collection("messages")
      .where("from", "==", user2)
      .where("to", "==", user1)
      .orderBy("createdAt")
      .get();

    const messages = [];
    snapshot1.forEach(doc => messages.push({ id: doc.id, ...doc.data() }));
    snapshot2.forEach(doc => messages.push({ id: doc.id, ...doc.data() }));


    messages.sort((a, b) => {
      const t1 = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : new Date(a.createdAt).getTime();
      const t2 = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : new Date(b.createdAt).getTime();
      return t1 - t2;
    });

    res.json({ success: true, messages });
  } catch (err) {
    console.error("Error fetching messages:", err);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});


app.get("/myLessons", async (req, res) => {
  const { phone } = req.query;
  if (!phone) return res.status(400).json({ error: "Missing phone" });
  try {
    const userDoc = await db.collection("users").doc(phone).get();
    if (!userDoc.exists) return res.status(404).json({ error: "Student not found" });
    const user = userDoc.data();
    res.json({ success: true, lessons: user.lessons || [] });
  } catch (err) {
    console.error("Error fetching myLessons:", err);
    res.status(500).json({ error: "Failed to fetch lessons" });
  }
});

app.post("/markLessonDone", async (req, res) => {
  const { phone, lessonId } = req.body;
  if (!phone || lessonId === undefined) return res.status(400).json({ error: "Missing phone or lessonId" });
  try {
    const userRef = db.collection("users").doc(phone);
    const userDoc = await userRef.get();
    if (!userDoc.exists) return res.status(404).json({ error: "Student not found" });
    const user = userDoc.data();
    const lessons = (user.lessons || []).map((lesson, idx) =>
      idx == lessonId ? { ...lesson, status: "Done" } : lesson
    );
    await userRef.update({ lessons });
    res.json({ success: true, message: "Lesson marked as done" });
  } catch (err) {
    console.error("Error marking lesson done:", err);
    res.status(500).json({ error: "Failed to mark lesson as done" });
  }
});

app.put("/editProfile", async (req, res) => {
  const { phone, name, email } = req.body;
  if (!phone || (!name && !email)) return res.status(400).json({ error: "Missing phone or data" });
  try {
    const userRef = db.collection("users").doc(phone);
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    await userRef.update(updateData);
    res.json({ success: true, message: "Profile updated" });
  } catch (err) {
    console.error("Error updating profile:", err);
    res.status(500).json({ error: "Failed to update profile" });
  }
});
app.get("/instructors", async (req, res) => {
  try {
    const snapshot = await db.collection("users").where("userType", "==", "instructor").get();
    const instructors = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      instructors.push({
        key: data.phoneNumber,
        name: data.name,
        phoneNumber: data.phoneNumber,
      });
    });
    res.json({ success: true, instructors });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch instructors" });
  }
});
app.get("/users/:phoneNumber", async (req, res) => {
  const { phoneNumber } = req.params;
  try {
    const doc = await db.collection("users").doc(phoneNumber).get();
    if (!doc.exists) return res.json({ success: false, error: "User not found" });
    const data = doc.data();
    res.json({
      success: true,
      user: {
        name: data.name,
        phoneNumber: data.phoneNumber,
        email: data.email,
        userType: data.userType,
        lessons: data.lessons || [],
      
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: "Server error" });
  }
});

// io.to(receiverId).emit("receive_message", {
//   from,
//   content,
//   createdAt: new Date(),
// });
const PORT = process.env.PORT || 3000;
http.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
