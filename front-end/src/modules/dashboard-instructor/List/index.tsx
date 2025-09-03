import { Layout } from "antd";
import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "../Sidebar/index";
import AppHeader from "../../Components/AppHeader";
const { Content } = Layout;

const ListLayout = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sidebar />
      <Layout>
        <AppHeader onLogout={handleLogout}  name={user.name} role={user.role}/> 
        <Content style={{ padding: 24, background: "#f5f5f5" }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default ListLayout;
