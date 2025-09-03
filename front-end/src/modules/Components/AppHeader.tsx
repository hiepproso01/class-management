import { useEffect, useState } from "react";
import { Layout, Avatar, Badge, Dropdown, List, Menu } from "antd";
import { BellOutlined, UserOutlined, LogoutOutlined } from "@ant-design/icons";
import styled from "styled-components";
import type { MenuProps } from "antd";
import Profile from "./Profile";
import { io } from "socket.io-client";

const socket = io("http://localhost:3000");

const { Header } = Layout;

const StyledHeader = styled(Header)`
  background: #fff;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 0 20px;
  border-bottom: 1px solid #f0f0f0;
  gap: 16px;
`;

interface Notification {
  id: string;
  type: "message" | "lesson";
  content: string;
  createdAt: string;
}

const AppHeader = ({ onLogout}: { onLogout: () => void; name?: string; role?: "student" | "instructor" }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [hasNotification, setHasNotification] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [user, setUser] = useState<any>(JSON.parse(localStorage.getItem("user") || "{}"));

  useEffect(() => {
    socket.on("receive_message", (msg) => {
      if (msg.from === user.phoneNumber) return;
      setNotifications((prev) => [
        {
          id: Date.now().toString(),
          type: "message",
          content: `New message from ${msg.from}: ${msg.content}`,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setHasNotification(true);
    });

    socket.on("new_lesson", (lesson) => {
      setNotifications((prev) => [
        {
          id: Date.now().toString(),
          type: "lesson",
          content: `New lesson: ${lesson.title}`,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setHasNotification(true);
    });

    return () => {
      socket.off("receive_message");
      socket.off("new_lesson");
    };
  }, [user.phoneNumber]);

  const handleBellClick = () => {
    setHasNotification(false);
  };

  useEffect(() => {
    if (user.phoneNumber) {
      socket.emit("join", user.phoneNumber);
    }
  }, [user.phoneNumber]);


  const handleUpdateProfile = (newUser: any) => {
    setUser(newUser);
    localStorage.setItem("user", JSON.stringify(newUser));
  };

  const notificationMenu: MenuProps["items"] = [
    {
      key: "notifications",
      label: (
        <div style={{ width: 300, maxHeight: 300, overflowY: "auto" }}>
          {notifications.length > 0 ? (
            <List
              itemLayout="horizontal"
              dataSource={notifications}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={item.type === "message" ? "Message" : "Lesson"}
                    description={
                      <>
                        <div>{item.content}</div>
                        <div style={{ fontSize: 10, color: "#888" }}>
                          {new Date(item.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: false,
                          })}
                        </div>
                      </>
                    }
                  />
                </List.Item>
              )}
            />
          ) : (
            <div style={{ padding: 12, textAlign: "center" }}>No notifications</div>
          )}
        </div>
      ),
    },
  ];

const avatarMenuItems: MenuProps["items"] = [
  ...(user.role !== "student"
    ? [
        {
          key: "profile",
          label: "Profile",
          icon: <UserOutlined />,
          onClick: () => setProfileOpen(true),
        },
      ]
    : []),
  {
    key: "logout",
    label: "Logout",
    icon: <LogoutOutlined />,
    onClick: onLogout,
  },
];
const avatarMenu = <Menu items={avatarMenuItems} />;
  return (
    <StyledHeader>
      <Dropdown
        menu={{ items: notificationMenu }}
        trigger={["click"]}
        placement="bottomRight"
        onOpenChange={(open) => open && handleBellClick()}
      >
        <Badge dot={hasNotification}>
          <BellOutlined style={{ fontSize: 20, marginRight: 24, cursor: "pointer" }} />
        </Badge>
      </Dropdown>
      <Dropdown overlay={avatarMenu} trigger={["click"]} placement="bottomRight">
        <Avatar size="large" icon={<UserOutlined />} style={{ cursor: "pointer" }} />
      </Dropdown>
      <span style={{ marginLeft: 8, fontWeight: 500 }}>{user.name}</span>
      {user.role === "student" && (
          <Profile
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        user={user}
        onUpdate={handleUpdateProfile}
      />
      )}
    
    </StyledHeader>
  );
};


export default AppHeader;
