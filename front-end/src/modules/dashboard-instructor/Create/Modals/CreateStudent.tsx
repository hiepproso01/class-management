import { Modal, Form, Input, Row, Col, Button } from "antd";

interface CreateStudentModalProps {
  open: boolean;
  onClose: () => void;
  onFinish: (values: any) => void;
}

const CreateStudentModal = ({ open, onClose, onFinish }: CreateStudentModalProps) => {
  const [form] = Form.useForm();

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        if(onFinish){
          onFinish(values);
        }
        
        form.resetFields();
      })
      .catch(() => {});
  };

  return (
    <Modal
      open={open}
      title="Create Student"
      onCancel={onClose}
      footer={[
        <Button key="create" type="primary" onClick={handleOk}>
          Create
        </Button>,
      ]}
      width={700}
      centered
      
    >
      <Form
        form={form}
        layout="vertical"
        name="create_student_form"
      >
        <Row gutter={24}>
          <Col span={12}>
            <Form.Item
              label="Student Name"
              name="name"
              rules={[{ required: true, message: "Please input student name!" }]}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Phone Number"
              name="phone"
              rules={[{ required: true, message: "Please input phone number!" }]}
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={24}>
          <Col span={12}>
            <Form.Item
              label="Email Address"
              name="email"
              rules={[{ type: "email", message: "Please enter a valid email!" }]}
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item
          label="Address"
          name="address"
        >
          <Input />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default CreateStudentModal;