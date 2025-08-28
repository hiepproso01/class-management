import { Modal, Form, Input, Row, Col, Button } from "antd";
import { useEffect } from "react";

interface EditStudentModalProps {
    open: boolean;
    onClose: () => void;
    onFinish: (values: any) => void;
    student: any;
}
const EditStudentModal = ({open,onClose,onFinish,student}:EditStudentModalProps) =>{
   const [form] = Form.useForm();

   useEffect(() => {
     if (student && open) {
       form.setFieldsValue({
         name: student.name,
         phone: student.phoneNumber || student.phone,
         email: student.email,
         address: student.address,
       });
     } else {
       form.resetFields();
     }
   }, [student, open, form]);

   const handleOk = () => {
     form
       .validateFields()
       .then((values) => {
         if (onFinish) onFinish({ ...student, ...values });
         form.resetFields();
         onClose();
       })
       
   };

    return(
      <Modal
        open={open}
        title="Edit Student"
        onCancel={onClose}
        footer={[
          <Button key="edit" type="primary" onClick={handleOk}>
            Edit
          </Button>,
        ]}
        width={700}
        centered
      >
        <Form
          form={form}
          layout="vertical"
          name="edit_student_form"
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
                <Input disabled />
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
    )

}
export default EditStudentModal;
