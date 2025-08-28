import { useEffect, useState } from "react";
import { Input, List, Avatar, Layout } from "antd";
import { io } from "socket.io-client";

const socket = io("http://localhost:3000");

interface Message {
  _id?: string;
  from: string;
  to: string;
  content: string;
  createdAt: string;
}

const MessagePage = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const currentUser = storedUser.userType === "instructor" ? storedUser.phoneNumber : null;


  useEffect(() => {
    socket.emit("join", currentUser);
  }, [currentUser]);

  useEffect(() => {
    fetch("http://localhost:3000/students")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setUsers(data.students);
      });
  }, []);

  useEffect(() => {
    if (!selectedUser) {
      setMessages([]);
      return;
    }
    fetch(
      `http://localhost:3000/messages?user1=${currentUser}&user2=${selectedUser}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setMessages(data.messages);
      });
  }, [selectedUser]);

  useEffect(() => {
    socket.on("receive_message", (msg: Message) => {
      if (
        (msg.from === currentUser && msg.to === selectedUser) ||
        (msg.from === selectedUser && msg.to === currentUser)
      ) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    return () => {
      socket.off("receive_message");
    };
  }, [selectedUser, currentUser]);

  const sendMessage = () => {
    if (!input.trim() || !selectedUser) return;
    const msg: Message = {
      from: currentUser,
      to: selectedUser,
      content: input,
      createdAt: new Date().toISOString(),
    };
    socket.emit("send_message", msg);
    setInput("");
  };

  return (
    <Layout style={{ height: "100vh" }}>
      {/* Sidebar danh sách user */}
      <Layout.Sider width={250} style={{ background: "#fff", padding: 16 }}>
        <div style={{ fontWeight: 600, marginBottom: 16 }}>All Students</div>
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
      <Layout.Content
        style={{ padding: 24, background: "#fafafa" }}
      >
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
                    msg.from === currentUser ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    background:
                      msg.from === currentUser ? "#bae7ff" : "#f5f5f5",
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
                    {new Date(msg.createdAt).toLocaleTimeString()}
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

export default MessagePage;
