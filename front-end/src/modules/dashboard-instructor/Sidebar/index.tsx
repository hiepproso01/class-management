import { Layout, Menu } from "antd";
import {
  TeamOutlined,
  BookOutlined,
  MessageOutlined,
} from "@ant-design/icons";
import { Link, useLocation } from "react-router-dom";
import styled from "styled-components";

const { Sider } = Layout;

const StyledSider = styled(Sider)`
  background: #fff;
  border-right: 1px solid #f0f0f0;
  .ant-menu {
    border-inline-end: none;
  }
`;

const Sidebar = () => {
  const location = useLocation();
  const path = location.pathname.replace("/instructor-dashboard/", "").split("/")[0] || "students";

  return (
    <StyledSider width={220}>
      <Menu
        mode="inline"
        selectedKeys={[path]}
        items={[
          {
            key: "students",
            icon: <TeamOutlined />,
            label: <Link to="/instructor-dashboard/students">Manage Students</Link>,
          },
          {
            key: "lessons",
            icon: <BookOutlined />,
            label: <Link to="/instructor-dashboard/lessons">Manage Lessons</Link>,
          },
          {
            key: "messages",
            icon: <MessageOutlined />,
            label: <Link to="/instructor-dashboard/messages">Message</Link>,
          },
        ]}
      />
    </StyledSider>
  );
};

export default Sidebar;
