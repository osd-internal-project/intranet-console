import { Button, Table, TablePaginationConfig, TableProps, Tag, Tooltip } from "antd";
import React from "react";
import { dateFormatTimeNoTIme } from "@/app/utils";
import { IOverTimeForm, overtimeStatusText, overtimeTypeDateText } from "@/app/common/overtime";
import { StopOutlined } from "@ant-design/icons";

export interface props {
  dataTable: { data: IOverTimeForm[]; count: number };
  changePagination: (page: TablePaginationConfig) => void;
  pagination: TablePaginationConfig;
  handleOpenModal: (status: boolean, data: IOverTimeForm) => void;
  onCancel: (id: string) => void;
}

export const TableOvertime: React.FC<props> = ({ dataTable, changePagination, pagination, handleOpenModal, onCancel }): React.ReactElement => {
  const columns: TableProps<IOverTimeForm>["columns"] = [
    {
      key: "no",
      title: "ลำดับ",
      dataIndex: "no",
      render: (id, record, index) => (pagination.current && pagination.pageSize ? (pagination.current - 1) * pagination.pageSize + (index + 1) : ""),
    },
    {
      key: "dateStart",
      title: "วันที่ทำ OT",
      dataIndex: "dateStart",
      render: (_) => dateFormatTimeNoTIme(_),
    },
    {
      key: "detailWork",
      title: "รายละเอียดการทำ OT",
      dataIndex: "detailWork",
    },
    {
      key: "id",
      title: "เวลาเริ่ม - เวลาสิ้นสุด",
      dataIndex: "id",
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
      title: "ระยะเวลารวม",
      dataIndex: "totalTime",
    },
    {
      key: "workingTime",
      title: "ระยะเวลาทำงาน",
      dataIndex: "workingTime",
    },
    {
      key: "breakTime",
      title: "พัก",
      dataIndex: "breakTime",
    },
    {
      key: "id",
      title: "รายละเอียด",
      dataIndex: "id",
      render: (status, record) => {
        return <Button type="primary" size="small" onClick={() => handleOpenModal(true, record)}>{`รายละเอียด`}</Button>;
      },
    },
    {
      key: "status",
      title: "สถานะ",
      dataIndex: "status",
      render: (status) => {
        let color = "";
        switch (status) {
          case "waiting":
            color = "blue";
            break;
          case "approved":
            color = "green";
            break;
          case "reject":
            color = "red";
            break;
          case "cancel":
            color = "red";
            break;
          default:
            color = "default";
            break;
        }
        return <Tag color={color}>{overtimeStatusText(status)}</Tag>;
      },
    },
    {
      key: "approvedUser",
      title: "ผู้อนุมัติ",
      dataIndex: "approvedUser",
    },
    {
      key: "approvedDate",
      title: "วันที่อนุมัติ",
      dataIndex: "approvedDate",
      render: (_) => dateFormatTimeNoTIme(_),
    },
    {
      fixed: "right",
      key: "id",
      title: "...",
      dataIndex: "id",
      render: (_, record) => {
        return (
          <div className="flex justify-center gap-1">
            <Tooltip title="ยกเลิก">
              <Button
                size="small"
                type="link"
                danger
                icon={<StopOutlined />}
                onClick={() => onCancel(record?.overTimeID as string)}
                disabled={record.status !== "waiting"}>{`ยกเลิก`}</Button>
            </Tooltip>
          </div>
        );
      },
      // width: 150,
      align: "center",
    },
  ];
  return (
    <div>
      <Table
        columns={columns}
        size="small"
        dataSource={dataTable.data}
        rowKey="id"
        onChange={changePagination}
        pagination={{ ...pagination, total: dataTable.count }}
        scroll={{ x: "max-content" }}
      />
    </div>
  );
};
