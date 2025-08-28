import { useEffect, useState } from "react";
import { Table, Tag, Button, message } from "antd";

// Lấy phone từ localStorage hoặc context
const currentStudentPhone = localStorage.getItem("studentPhone") || "03333341";

interface Lesson {
  title: string;
  description: string;
  status: "Pending" | "Done";
  assignedAt?: any;
}

const StudentLessonsPage = () => {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`http://localhost:3000/myLessons?phone=${currentStudentPhone}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) setLessons(data.lessons);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleMarkDone = async (lessonIdx: number) => {
    try {
      const res = await fetch(`http://localhost:3000/markLessonDone`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: currentStudentPhone,
          lessonId: lessonIdx,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setLessons(prev =>
          prev.map((lesson, idx) =>
            idx === lessonIdx ? { ...lesson, status: "Done" } : lesson
          )
        );
        message.success("Đã đánh dấu hoàn thành!");
      } else {
        message.error(data.error || "Lỗi cập nhật trạng thái");
      }
    } catch {
      message.error("Lỗi kết nối server");
    }
  };

  const columns = [
    {
      title: "Tiêu đề",
      dataIndex: "title",
      key: "title",
    },
    {
      title: "Mô tả",
      dataIndex: "description",
      key: "description",
    },

    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      render: (status: string) =>
        status === "Done" ? (
          <Tag color="green">Hoàn thành</Tag>
        ) : (
          <Tag color="orange">Chưa hoàn thành</Tag>
        ),
    },
    {
      title: "Thao tác",
      key: "action",
      render: (_: any, record: Lesson, idx: number) =>
        record.status === "Pending" ? (
          <Button type="primary" onClick={() => handleMarkDone(idx)}>
            Đánh dấu hoàn thành
          </Button>
        ) : null,
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <h2>My Lesson</h2>
      <Table
        columns={columns}
        dataSource={lessons}
        rowKey={(_, idx) => (idx !== undefined ? idx.toString() : "")}
        loading={loading}
        pagination={false}
      />
    </div>
  );
};

export default StudentLessonsPage;