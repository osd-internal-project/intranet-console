import { IOverTimeForm, overtimeStatusText, overtimeTypeDateText } from "@/app/common/overtime";
import { CheckOutlined, CloseOutlined, DeleteOutlined, StopOutlined } from "@ant-design/icons";
import { Button, Divider, Grid, Table, TablePaginationConfig, TableProps, Tag, Tooltip } from "antd";
import React from "react";
import { DetailWorkText } from "./detail-work-text";
import { formatDate, statusColor } from "./detail-view";

export interface Props {
  dataResource: { data: IOverTimeForm[]; total: number };
  loading: boolean;
  pagination: TablePaginationConfig;
  changePagination: (page: TablePaginationConfig) => void;
  canApprove: (record: IOverTimeForm) => boolean;
  canReject: (record: IOverTimeForm) => boolean;
  canDelete: boolean;
  handleOpenModal: (record: IOverTimeForm) => void;
  onCancelRecord: (record: IOverTimeForm) => void;
  onFinishDelete: (record: IOverTimeForm) => void;
}

interface ActionIconProps {
  title: string;
  icon: React.ReactNode;
  style: React.CSSProperties;
  disabled?: boolean;
  onClick: () => void;
}

const DISABLED_STYLE: React.CSSProperties = { color: "#D0D5DD", background: "transparent", borderColor: "transparent" };

const ActionIcon: React.FC<ActionIconProps> = ({ title, icon, style, disabled, onClick }) => (
  <Tooltip title={title}>
    <Button size="small" aria-label={title} icon={icon} disabled={disabled} style={disabled ? DISABLED_STYLE : style} onClick={onClick} />
  </Tooltip>
);

const TableOvertimeHistory: React.FC<Props> = ({
  dataResource,
  loading,
  pagination,
  changePagination,
  canApprove,
  canReject,
  canDelete,
  handleOpenModal,
  onCancelRecord,
  onFinishDelete,
}): React.ReactElement => {
  const screens = Grid.useBreakpoint();

  const columns: TableProps<IOverTimeForm>["columns"] = [
    {
      key: "no",
      title: "ลำดับ",
      dataIndex: "no",
      align: "center",
      render: (id, record, index) =>
        pagination.current && pagination.pageSize ? (pagination.current - 1) * pagination.pageSize + (index + 1) : null,
    },
    {
      key: "status",
      title: "สถานะ",
      dataIndex: "status",
      align: "center",
      render: (status: string) => (
        <Tag color={statusColor(status)} className="!m-0">
          {overtimeStatusText(status)}
        </Tag>
      ),
    },
    {
      key: "fullname",
      title: "ชื่อ - สกุล",
      dataIndex: "fullname",
    },
    {
      key: "detailWork",
      title: "รายละเอียด",
      dataIndex: "detailWork",
      render: (_) => <DetailWorkText text={_} />,
    },
    {
      key: "dateStart",
      title: "วันที่ทำ OT",
      dataIndex: "dateStart",
      render: (_) => formatDate(_),
    },
    {
      key: "id",
      title: "เวลาเริ่ม - สิ้นสุด",
      dataIndex: "id",
      align: "center",
      render: (_, record) => (
        <span>
          {record.startTime} - {record.endTime}
        </span>
      ),
    },
    {
      key: "typeDate",
      title: "วันที่ทำการ",
      dataIndex: "typeDate",
      render: (_) => <span>{overtimeTypeDateText(_)}</span>,
    },
    {
      key: "totalTime",
      title: "รวม",
      dataIndex: "totalTime",
      align: "center",
    },
    {
      key: "breakTime",
      title: "พัก",
      dataIndex: "breakTime",
      align: "center",
    },
    {
      key: "workingTime",
      title: "ทำงาน",
      dataIndex: "workingTime",
      align: "center",
    },
    {
      key: "createdAt",
      title: "วันที่สร้าง",
      dataIndex: "createdAt",
      render: (_) => formatDate(_, true),
    },
    {
      key: "view",
      title: "ดูข้อมูล",
      dataIndex: "id",
      align: "center",
      render: (_, record) => (
        <Button size="small" type="primary" ghost onClick={() => handleOpenModal(record)}>
          ดูข้อมูล
        </Button>
      ),
    },
    {
      fixed: screens.md ? "right" : undefined,
      key: "action",
      title: "...",
      dataIndex: "id",
      align: "center",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          <ActionIcon
            title="อนุมัติ"
            icon={<CheckOutlined />}
            style={{ color: "#fff", background: "#15803D", borderColor: "#15803D" }}
            disabled={!canApprove(record)}
            onClick={() => handleOpenModal(record)}
          />
          <ActionIcon
            title="ไม่อนุมัติ"
            icon={<CloseOutlined />}
            style={{ color: "#D92D20", background: "#FEF3F2", borderColor: "#FDA29B" }}
            disabled={!canReject(record)}
            onClick={() => handleOpenModal(record)}
          />
          <ActionIcon
            title="ยกเลิก"
            icon={<StopOutlined />}
            style={{ color: "#475467", background: "#fff", borderColor: "#98A2B3", borderStyle: "dashed" }}
            disabled={record.status !== "waiting"}
            onClick={() => onCancelRecord(record)}
          />
          {canDelete ? (
            <>
              <Divider type="vertical" className="!mx-0" />
              <ActionIcon
                title="ลบ"
                icon={<DeleteOutlined />}
                style={{ color: "#D92D20", background: "transparent", borderColor: "transparent" }}
                onClick={() => onFinishDelete(record)}
              />
            </>
          ) : null}
        </div>
      ),
    },
  ];
  return (
    <Table
      columns={columns}
      size="small"
      loading={loading}
      dataSource={dataResource.data}
      rowKey="id"
      onChange={changePagination}
      pagination={{ ...pagination, total: dataResource.total, showSizeChanger: true }}
      scroll={{ x: "max-content" }}
    />
  );
};

export default TableOvertimeHistory;
