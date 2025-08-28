import { Modal, Form, Input, Row, Col, Button, Select } from "antd";

interface CreateLessonModalProps {
  open: boolean;
  onClose: () => void;
  onFinish: (values: any) => void;
  students: { name: string; phoneNumber: string }[];
}

const CreateLessonModal = ({ open, onClose, onFinish, students }: CreateLessonModalProps) => {
  const [form] = Form.useForm();

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        if (onFinish) {
          onFinish(values);
        }
        form.resetFields();
      })
      .catch(() => {});
  };

  return (
    <Modal
      open={open}
      title="Assign Lesson"
      onCancel={onClose}
      footer={[
        <Button key="create" type="primary" onClick={handleOk}>
          Assign
        </Button>,
      ]}
      width={700}
      centered
     
    >
      <Form
        form={form}
        layout="vertical"
        name="create_lesson_form"
      >
        <Row gutter={24}>
          <Col span={24}>
            <Form.Item
              label="Lesson Title"
              name="title"
              rules={[{ required: true, message: "Please input lesson title!" }]}
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={24}>
          <Col span={24}>
            <Form.Item
              label="Description"
              name="description"
              rules={[{ required: true, message: "Please input description!" }]}
            >
              <Input.TextArea rows={3} />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={24}>
          <Col span={24}>
            <Form.Item
              label="Assign to Students"
              name="studentPhones"
              rules={[{ required: true, message: "Please select at least one student!" }]}
            >
              <Select
                mode="multiple"
                placeholder="Select students"
                options={students.map(stu => ({
                  label: `${stu.name} (${stu.phoneNumber})`,
                  value: stu.phoneNumber,
                }))}
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default CreateLessonModal;