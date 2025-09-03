import { useState,useEffect } from "react";
import { Table, Button, Space, Tag, Input, Card,message } from "antd";
import styled from "styled-components";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import CreateStudentModal from "../../Create/Modals/CreateStudent";
import EditStudentModal from "../../Edit/Modals";
import ConfirmModal from "../../components/ConfirmModal";
interface Student {
  key: string;
  name: string;
  email: string;
  status: "Active" | "Inactive";
}

const Wrapper = styled.div`
  padding: 24px;
  .header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 16px;
  }
`;

const StudentsPage = () => {
  const [isCreateStudentModal, setIsCreateStudentModal] = useState<boolean>(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [openEdit, setOpenEdit] = useState(false);
  const [editStudent, setEditStudent] = useState<any>(null);
  const [deletePhone, setDeletePhone] = useState<string | null>(null);
  const [openConfirm, setOpenConfirm] = useState(false);
  const handleSearch = async (value: string) => {
  try {
    if (!value) {
      // Nếu không nhập gì, load lại toàn bộ danh sách
      fetchStudents();
      return;
    }
    const res = await fetch(`http://localhost:3000/student/${value}`);
    const data = await res.json();
    if (data.success) {
      // API trả về 1 student, nên phải đưa vào mảng
      const mapped = [{
        key: data.student.id,
        name: data.student.name,
        email: data.student.email,
        status: "Active" as "Active", 
      }];
      setStudents(mapped);
    } else {
      setStudents([]); // Không tìm thấy thì clear danh sách
      message.error(data.error || "Student not found");
    }
  } catch (err) {
    message.error("Failed to fetch students");
  }
};


  const fetchStudents = async () => {
    try {
      const res = await fetch("http://localhost:3000/students");
      const data = await res.json();
      if (data.success) {
        const mapped = data.students.map((item: any) => ({
          key: item.id,
          name: item.name,
          email: item.email,
          status: "Active", 
        }));
        setStudents(mapped);
      }
    } catch (err) {
      message.error("Failed to fetch students");
    }
  };
  useEffect(() => {
    fetchStudents();
  }, []);
  const handleFinish = async (values: any) => {
    try {
      const res = await fetch("http://localhost:3000/addStudent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (data.success) {
        message.success("Tạo thành công!");
        fetchStudents();
        setIsCreateStudentModal(false);
      } else {
        message.error(data.error || "Failed to add student");
      }
    } catch (err) {
      message.error("Failed to add student");
    }
  };
const handleDetail = async (phoneNumber: string) => {
  try {
    const res = await fetch(`http://localhost:3000/student/${phoneNumber}`);
    const data = await res.json();
    if (data.success) {
      setEditStudent(data.student);
      console.log(data.student)
      setOpenEdit(true);
    } else {
      message.error(data.error || "Không tìm thấy student");
    }
  } catch (err) {
    message.error("Lỗi khi lấy thông tin student");
  }
};
const handleEditFinish = async (values: any) => {
  try {
    const res = await fetch(`http://localhost:3000/editStudent/${values.phone}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await res.json();
    if (data.success) {
      message.success("Cập nhật thành công!");
      fetchStudents();
      setOpenEdit(false);
      
    } else {
      message.error(data.error || "Cập nhật thất bại");
    }
  } catch (err) {
    message.error("Cập nhật thất bại");
  }
};

  const handleDelete = async () => {
    if (!deletePhone) return;
    try {
      const res = await fetch(`http://localhost:3000/student/${deletePhone}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        message.success("Xóa thành công!");
        fetchStudents();
      } else {
        message.error(data.error || "Xóa thất bại");
      }
    } catch (err) {
      message.error("Xóa thất bại");
    }
    setOpenConfirm(false);
    setDeletePhone(null);
  };
  const columns: ColumnsType<Student> = [
    {
      title: "Student Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) =>
        status === "Active" ? (
          <Tag color="green">Active</Tag>
        ) : (
          <Tag color="red">Inactive</Tag>
        ),
    },
    {
      title: "Action",
      key: "action",
      render: (record) => (
        <Space>
          <Button type="primary" icon={<EditOutlined />}
          onClick={() => handleDetail(record.key)}
          >
            Edit
          </Button>
          <Button danger icon={<DeleteOutlined />}
           onClick={() => {
              setDeletePhone(record.key);
              setOpenConfirm(true);
            }}
          >
            Delete
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Wrapper>
      <div className="header">
        <h2>Manage Students</h2>
        <Space>
          <Input.Search placeholder="Filter" allowClear style={{ width: 200 }} onSearch={handleSearch} />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsCreateStudentModal(true)}>
            Add Student
          </Button>
        </Space>
      </div>
     <CreateStudentModal
     open={isCreateStudentModal}
     onClose={() => setIsCreateStudentModal(false)}
     onFinish={handleFinish}
     />
     <EditStudentModal
       open={openEdit}
       onClose={() => setOpenEdit(false)}
       onFinish={handleEditFinish}
       student={editStudent}
     />
     <ConfirmModal
        open={openConfirm}
        onCancel={() => {
          setOpenConfirm(false);
          setDeletePhone(null);
        }}
        onOk={handleDelete}
        title="Xác nhận xoá"
        content="Bạn có chắc chắn muốn xoá học viên này?"
      />
      <Card>
        <Table columns={columns}  dataSource={students} pagination={false} />
      </Card>
    </Wrapper>
  );
};

export default StudentsPage;
