import { useState, useEffect } from "react";
import { Table, Button, Space, Tag, Input, Card, message } from "antd";
import styled from "styled-components";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import CreateLessonModal from "../../Create/Modals/CreateLesson";
import ConfirmModal from "../../components/ConfirmModal";

interface Lesson {
  key: string;
  title: string;
  description: string;
  studentName: string;
  studentPhone: string;
  status: "Pending" | "Done";
}

const Wrapper = styled.div`
  padding: 24px;
  .header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 16px;
  }
`;

const LessonsPage = () => {
  const [isCreateLessonModal, setIsCreateLessonModal] = useState<boolean>(false);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [search, setSearch] = useState<string>("");
  const [deleteLesson, setDeleteLesson] = useState<string | null>(null);
  const [openConfirm, setOpenConfirm] = useState(false);

  const fetchStudents = async () => {
    try {
      const res = await fetch("http://localhost:3000/students");
      const data = await res.json();
      if (data.success) {
        setStudents(data.students);
      }
    } catch (err) {
      message.error("Failed to fetch students");
    }
  };

  const fetchLessons = async () => {
    try {
      const res = await fetch("http://localhost:3000/lessons");
      const data = await res.json();
      if (data.success) {
        setLessons(
          data.lessons.map((item: any) => ({
            key: item.id,
            title: item.title,
            description: item.description,
            studentName: item.studentName,
            studentPhone: item.studentPhone,
            status: item.status,
          }))
        );
      }
    } catch (err) {
      message.error("Failed to fetch lessons");
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchLessons();
  }, []);

  // Tìm kiếm
  const filteredLessons = lessons.filter(
    (lesson) =>
      lesson.title.toLowerCase().includes(search.toLowerCase()) ||
      lesson.studentPhone.includes(search) ||
      lesson.studentName.toLowerCase().includes(search.toLowerCase())
  );

  // Thêm bài học mới
  const handleFinish = async (values: any) => {
    try {
      const res = await fetch("http://localhost:3000/assignLesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (data.success) {
        message.success("Giao bài học thành công!");
        fetchLessons();
        setIsCreateLessonModal(false);
      } else {
        message.error(data.error || "Giao bài thất bại");
      }
    } catch (err) {
      message.error("Giao bài thất bại");
    }
  };

  // Xoá bài học
  const handleDelete = async () => {
    if (!deleteLesson) return;
    try {
      const res = await fetch(`http://localhost:3000/lesson/${deleteLesson}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        message.success("Xóa bài học thành công!");
        fetchLessons();
      } else {
        message.error(data.error || "Xóa thất bại");
      }
    } catch (err) {
      message.error("Xóa thất bại");
    }
    setOpenConfirm(false);
    setDeleteLesson(null);
  };

  const columns: ColumnsType<Lesson> = [

    {
      title: "Student Name",
      dataIndex: "studentName",
      key: "studentName",
    },
    {
      title: "Phone Number",
      dataIndex: "studentPhone",
      key: "studentPhone",
    },
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) =>
        status === "Done" ? (
          <Tag color="green">Completed</Tag>
        ) : (
          <Tag color="orange">In Progress</Tag>
        ),
    },
    {
      title: "Actions",
      key: "action",
      render: (_, record) => (
        <Space>
          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={() => {
              setDeleteLesson(record.key);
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
        <h2>Manage Lessons</h2>
        <Space>
          <Input.Search
            placeholder="Filter by student or title"
            allowClear
            style={{ width: 220 }}
            onSearch={setSearch}
          />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setIsCreateLessonModal(true)}
          >
            Assign Lesson
          </Button>
        </Space>
      </div>
      <CreateLessonModal
        open={isCreateLessonModal}
        onClose={() => setIsCreateLessonModal(false)}
        onFinish={handleFinish}
        students={students}
      />
      <ConfirmModal
        open={openConfirm}
        onCancel={() => {
          setOpenConfirm(false);
          setDeleteLesson(null);
        }}
        onOk={handleDelete}
        title="Xác nhận xoá"
        content="Bạn có chắc chắn muốn xoá bài học này?"
      />
      <Card>
        <Table columns={columns} dataSource={filteredLessons} pagination={false} />
      </Card>
    </Wrapper>
  );
};

export default LessonsPage;