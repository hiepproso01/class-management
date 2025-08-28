import { Modal, Button } from "antd";

interface ConfirmModalProps {
  open: boolean;
  onCancel: () => void;
  onOk: () => void;
  title?: string;
  content?: string;
}

const ConfirmModal = ({ open, onCancel, onOk, title, content }: ConfirmModalProps) => (
  <Modal
    open={open}
    title={title || "Xác nhận"}
    onCancel={onCancel}
    footer={[
      <Button key="cancel" onClick={onCancel}>
        Bỏ qua
      </Button>,
      <Button key="ok" type="primary" danger onClick={onOk}>
        Đồng ý
      </Button>,
    ]}
    centered
  >
    {content || "Bạn có chắc chắn muốn xóa?"}
  </Modal>
);

export default ConfirmModal;