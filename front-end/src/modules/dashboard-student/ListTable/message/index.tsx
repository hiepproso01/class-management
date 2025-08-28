import { useEffect, useState } from "react";
import { Input, List, Avatar, Layout } from "antd";
import { io } from "socket.io-client";

const socket = io("http://localhost:3000");

interface Message {
  from: string;
  to: string;
  content: string;
  createdAt: string;
}
interface User {
  key: string;
  name: string;
  phoneNumber: string;
}

const currentStudent = JSON.parse(localStorage.getItem("user") || "{}");
const currentStudentPhone = currentStudent.phoneNumber || "";

const StudentChatPage = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<string>("");


  useEffect(() => {
    if (currentStudentPhone) {
      socket.emit("join", currentStudentPhone);
    }
  }, [currentStudentPhone]);

  useEffect(() => {
    fetch("http://localhost:3000/instructors")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.instructors.length > 0) {
          setUsers(data.instructors);
          setSelectedUser(data.instructors[0].phoneNumber);
        }
      });
  }, []);

  useEffect(() => {
    if (!currentStudentPhone || !selectedUser) {
      setMessages([]);
      return;
    }
    fetch(
      `http://localhost:3000/messages?user1=${currentStudentPhone}&user2=${selectedUser}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setMessages(data.messages);
      });
  }, [currentStudentPhone, selectedUser]);

  useEffect(() => {
    const handleReceive = (msg: Message) => {
      if (
        (msg.from === currentStudentPhone && msg.to === selectedUser) ||
        (msg.from === selectedUser && msg.to === currentStudentPhone)
      ) {
        setMessages((prev) => {
          if (
            prev.some(
              (m) => m.createdAt === msg.createdAt && m.from === msg.from
            )
          ) {
            return prev;
          }
          return [...prev, msg];
        });
      }
    };
    socket.on("receive_message", handleReceive);
    return () => {
      socket.off("receive_message", handleReceive);
    };
  }, [selectedUser, currentStudentPhone]);

  const sendMessage = () => {
    if (!input.trim() || !selectedUser) return;
    const msg: Message = {
      from: currentStudentPhone,
      to: selectedUser,
      content: input,
      createdAt: new Date().toISOString(),
    };
  
    socket.emit("send_message", msg);
    setInput("");
  };

  return (
    <Layout style={{ height: "100vh" }}>
      <Layout.Sider width={250} style={{ background: "#fff", padding: 16 }}>
        <div style={{ fontWeight: 600, marginBottom: 16 }}>Giáo viên</div>
        <List
          dataSource={users}
          renderItem={(user) => (
            <List.Item
              style={{
                background:
                  selectedUser === user.phoneNumber ? "#e6f7ff" : "#fff",
                cursor: "pointer",
                borderRadius: 8,
                marginBottom: 8,
              }}
              onClick={() => setSelectedUser(user.phoneNumber)}
            >
              <List.Item.Meta
                avatar={
                  <Avatar icon={<span role="img" aria-label="user">👤</span>} />
                }
                title={user.name}
                description={user.phoneNumber}
              />
            </List.Item>
          )}
        />
      </Layout.Sider>
      <Layout.Content style={{ padding: 24, background: "#fafafa" }}>
        <div
          style={{
            height: "70vh",
            overflowY: "auto",
            marginBottom: 16,
            background: "#fff",
            borderRadius: 8,
            padding: 16,
          }}
        >
          <List
            dataSource={messages}
            renderItem={(msg) => (
              <List.Item
                style={{
                  justifyContent:
                    msg.from === currentStudentPhone ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    background:
                      msg.from === currentStudentPhone ? "#bae7ff" : "#f5f5f5",
                    padding: "8px 16px",
                    borderRadius: 16,
                    maxWidth: 300,
                  }}
                >
                  <div>{msg.content}</div>
                  <div
                    style={{
                      fontSize: 10,
                      color: "#888",
                      textAlign: "right",
                    }}
                  >
                    {msg.createdAt
                      ? new Date(msg.createdAt).toLocaleTimeString()
                      : ""}
                  </div>
                </div>
              </List.Item>
            )}
          />
        </div>
        <Input.Search
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onSearch={sendMessage}
          enterButton="Send"
          placeholder="Type a message..."
          disabled={!selectedUser}
        />
      </Layout.Content>
    </Layout>
  );
};

export default StudentChatPage;