import { OVERTIME_STATUS_OPTIONS, OVERTIME_TYPE_DATE_OPTIONS } from "@/app/common/overtime";
import { ExcelIcon } from "@/components/icon";
import { SearchOutlined } from "@ant-design/icons";
import { Button, DatePicker, Form, FormInstance, Input, Select } from "antd";
import React, { useRef } from "react";

export type OvertimeSortBy = "createdAt" | "dateStart" | "fullname";
export type OvertimeSortOrder = "desc" | "asc";

export interface OvertimeSearch {
  status?: string;
  fullname?: string;
  typeDate?: string;
  dateStart?: any;
  sortBy: OvertimeSortBy;
  sortOrder: OvertimeSortOrder;
}

export const DEFAULT_SEARCH: OvertimeSearch = { sortBy: "createdAt", sortOrder: "desc" };

const SORT_BY_OPTIONS: { value: OvertimeSortBy; label: string }[] = [
  { value: "createdAt", label: "วันที่สร้าง" },
  { value: "dateStart", label: "วันที่ทำ OT" },
  { value: "fullname", label: "พนักงาน" },
];

/** คำกลางที่ใช้ได้ทั้งวันที่และชื่อ */
const SORT_ORDER_OPTIONS: { value: OvertimeSortOrder; label: string }[] = [
  { value: "desc", label: "มากไปน้อย" },
  { value: "asc", label: "น้อยไปมาก" },
];

/** หยุดพิมพ์ครบเวลานี้แล้วค้นชื่อให้เอง */
const NAME_SEARCH_DELAY = 500;

export interface props {
  filterForm: FormInstance;
  search: OvertimeSearch;
  total: number;
  onSearch: (value: Partial<OvertimeSearch>) => void;
  onClear: () => void;
  handleExport: () => void;
}

export const FilterOverTimeHistory: React.FC<props> = ({
  filterForm,
  search,
  total,
  onSearch,
  onClear,
  handleExport,
}): React.ReactElement => {
  const isFiltered = Boolean(search.fullname || search.typeDate || search.dateStart || search.status);

  const nameTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const searchName = (delay: number) => {
    clearTimeout(nameTimer.current);
    nameTimer.current = setTimeout(() => onSearch({ fullname: filterForm.getFieldValue("fullname")?.trim() || undefined }), delay);
  };

  const clear = () => {
    clearTimeout(nameTimer.current);
    onClear();
  };

  return (
    <div className="mb-3">
      <Form
        layout="vertical"
        form={filterForm}
        initialValues={DEFAULT_SEARCH}
        autoComplete="off"
        className="flex flex-wrap items-end gap-3 [&_.ant-form-item]:!mb-0 [&_.ant-form-item-label]:!pb-1"
        onValuesChange={(changed) => {
          if ("fullname" in changed) searchName(NAME_SEARCH_DELAY);
          else onSearch(changed);
        }}>
        <Form.Item label="สถานะ" name="status" className="w-full md:w-[120px]">
          <Select allowClear placeholder="ทั้งหมด" options={OVERTIME_STATUS_OPTIONS} />
        </Form.Item>
        <Form.Item label="ชื่อ" name="fullname" className="w-full md:w-[190px]">
          <Input allowClear placeholder="ชื่อพนักงาน" prefix={<SearchOutlined className="text-gray-400" />} onPressEnter={() => searchName(0)} />
        </Form.Item>
        <Form.Item label="วันที่ทำ OT" name="dateStart" className="w-full md:w-[230px]">
          <DatePicker.RangePicker className="w-full" format="DD/MM/YYYY" placeholder={["เริ่ม", "สิ้นสุด"]} />
        </Form.Item>
        <Form.Item label="วันที่ทำ OT (ประเภท)" name="typeDate" className="w-full md:w-[150px]">
          <Select allowClear placeholder="ทั้งหมด" options={OVERTIME_TYPE_DATE_OPTIONS} />
        </Form.Item>
        <Form.Item label="เรียงตาม" name="sortBy" className="w-[calc(50%-6px)] md:w-[120px]">
          <Select options={SORT_BY_OPTIONS} />
        </Form.Item>
        <Form.Item label="ลำดับการเรียง" name="sortOrder" className="w-[calc(50%-6px)] md:w-[120px]">
          <Select options={SORT_ORDER_OPTIONS} />
        </Form.Item>
        {isFiltered ? (
          <Button type="link" className="!px-1" onClick={clear}>
            ล้างตัวกรอง
          </Button>
        ) : null}
        <Button className="w-full md:ml-auto md:w-auto" disabled={total === 0} onClick={handleExport} icon={<ExcelIcon width="1.5rem" height="1.5rem" />}>
          ดาวน์โหลดไฟล์
        </Button>
      </Form>
    </div>
  );
};
