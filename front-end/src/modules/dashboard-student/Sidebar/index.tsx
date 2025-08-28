import { Layout, Menu } from "antd";
import {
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
  const path = location.pathname.replace("/student-dashboard/", "").split("/")[0] || "lessons-student";

  return (
    <StyledSider width={220}>
      <Menu
        mode="inline"
        selectedKeys={[path]}
        items={[
          {
            key: "lessons-student",
            icon: <BookOutlined />,
            label: <Link to="/student-dashboard/lessons-student">Manage Lessons</Link>,
          },
          {
            key: "messages-student",
            icon: <MessageOutlined />,
            label: <Link to="/student-dashboard/messages-student">Message</Link>,
          },
        ]}
      />
    </StyledSider>
  );
};

export default Sidebar;
