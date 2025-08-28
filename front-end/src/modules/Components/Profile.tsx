import { useState } from "react";
import { Modal, Form, Input, Button, message } from "antd";

const Profile = ({ open, onClose, user, onUpdate }: {
  open: boolean;
  onClose: () => void;
  user: any;
  onUpdate: (data: any) => void;
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleFinish = async (values: any) => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:3000/users/${user.phoneNumber}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (data.success) {
        message.success("Cập nhật thành công!");
        onUpdate(data.user);
        onClose();
      } else {
        message.error("Cập nhật thất bại!");
      }
    } catch {
      message.error("Có lỗi xảy ra!");
    }
    setLoading(false);
  };

  return (
    <Modal
      open={open}
      title="Edit Profile"
      onCancel={onClose}
      footer={null}
    
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={user}
        onFinish={handleFinish}
      >
        <Form.Item label="Name" name="name" rules={[{ required: true, message: "Please enter your name" }]}>
          <Input />
        </Form.Item>
        <Form.Item label="Email" name="email">
          <Input />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} block>
            Save Changes
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default Profile;