import { IOverTimeForm } from "@/app/common/overtime";
import { CheckOutlined, CloseOutlined } from "@ant-design/icons";
import { Button, Input, Modal } from "antd";
import React, { useState } from "react";
import { OvertimeDetail } from "./detail-view";

export interface props {
  data: IOverTimeForm;
  canApprove: boolean;
  canReject: boolean;
  onClose: () => void;
  onSubmit: (data: IOverTimeForm, type: "approved" | "reject", approvedDetail: string) => Promise<void>;
}

/** ดูข้อมูลและอนุมัติในหน้าต่างเดียว เนื้อหาเลื่อนได้ ส่วนกล่องเหตุผลและปุ่มตรึงไว้ด้านล่าง */
export const ModalOvertimeHistory: React.FC<props> = ({ data, canApprove, canReject, onClose, onSubmit }): React.ReactElement => {
  const [reason, setReason] = useState<string>("");
  const [reasonError, setReasonError] = useState<boolean>(false);
  const [saving, setSaving] = useState<"approved" | "reject" | null>(null);

  const submit = async (type: "approved" | "reject") => {
    if (type === "reject" && !reason.trim()) {
      setReasonError(true);
      return;
    }
    setSaving(type);
    await onSubmit(data, type, reason.trim());
    setSaving(null);
  };

  const footer =
    canApprove || canReject ? (
      <div className="border-0 border-t border-solid pt-3 text-left" style={{ borderColor: "#EAECF0" }}>
        <label htmlFor="approvedDetail" className="mb-1 block font-medium">
          รายละเอียดการดำเนินการ{" "}
          <span className="font-normal" style={{ color: reasonError ? "#D92D20" : "#667085" }}>
            {reasonError ? "กรุณาระบุเหตุผล" : "(ต้องกรอกเมื่อไม่อนุมัติ)"}
          </span>
        </label>
        <div className="flex flex-wrap items-stretch gap-2">
          <Input.TextArea
            id="approvedDetail"
            rows={2}
            maxLength={250}
            className="!w-full md:!w-auto md:flex-1"
            value={reason}
            status={reasonError ? "error" : undefined}
            placeholder="เช่น งานเรียบร้อยดี / มีปัญหา..."
            onChange={(event) => {
              setReason(event.target.value);
              setReasonError(false);
            }}
          />
          {canReject ? (
            <Button
              danger
              size="large"
              icon={<CloseOutlined />}
              className="max-md:flex-1 md:!h-auto md:min-w-[130px]"
              loading={saving === "reject"}
              disabled={saving === "approved"}
              onClick={() => submit("reject")}>
              ไม่อนุมัติ
            </Button>
          ) : null}
          {canApprove ? (
            <Button
              type="primary"
              size="large"
              icon={<CheckOutlined />}
              className="max-md:flex-1 md:!h-auto md:min-w-[130px]"
              style={{ background: "#15803D" }}
              loading={saving === "approved"}
              disabled={saving === "reject"}
              onClick={() => submit("approved")}>
              อนุมัติ
            </Button>
          ) : null}
        </div>
      </div>
    ) : (
      <Button onClick={onClose}>ปิด</Button>
    );

  return (
    <Modal
      title="รายละเอียดการทำงานล่วงเวลา"
      open
      onCancel={onClose}
      width={1000}
      style={{ top: 16, paddingBottom: 16 }}
      styles={{ body: { maxHeight: canApprove || canReject ? "calc(100dvh - 210px)" : "calc(100dvh - 145px)", overflowY: "auto", paddingRight: 8, marginRight: -8 } }}
      footer={footer}>
      <OvertimeDetail data={data} />
    </Modal>
  );
};
