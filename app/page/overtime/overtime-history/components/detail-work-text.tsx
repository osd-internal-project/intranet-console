import { Typography } from "antd";
import React from "react";

/** รายละเอียดงานในตาราง: แสดงหนึ่งบรรทัด กด "เพิ่มเติม" / "ยุบ" ได้เมื่อข้อความยาวเกินช่อง */
export const DetailWorkText: React.FC<{ text?: string | null }> = ({ text }) =>
  text ? (
    <Typography.Paragraph
      className="!mb-0"
      style={{ width: 240 }}
      ellipsis={{ rows: 1, expandable: "collapsible", symbol: (expanded) => (expanded ? "ยุบ" : "เพิ่มเติม") }}>
      {text}
    </Typography.Paragraph>
  ) : (
    <>-</>
  );
