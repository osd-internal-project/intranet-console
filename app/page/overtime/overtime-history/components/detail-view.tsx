import { CalculatorOutlined, CarOutlined, CheckCircleOutlined, FileTextOutlined } from "@ant-design/icons";
import { Tag } from "antd";
import dayjs from "dayjs";
import React from "react";
import { overtimeDistanceText, overtimeStatusText, overtimeTypeDateText } from "@/app/common/overtime";

export interface calculateItem {
  date: string;
  rate: number;
  timeRate: number;
  typeRate: string;
}

const MUTED = "#667085";

export const formatDate = (value?: string | Date | dayjs.Dayjs | null, withTime = false) =>
  value ? dayjs(value).format(withTime ? "DD/MM/YYYY HH:mm" : "DD/MM/YYYY") : "-";

export const statusColor = (status?: string | null) => {
  switch (status) {
    case "waiting":
      return "gold";
    case "approved":
      return "green";
    case "reject":
      return "red";
    default:
      return "default";
  }
};

const partTimeTypeText: Record<string, string> = {
  working: "ทำงาน",
  driving: "ขับรถ",
};

const show = (value?: React.ReactNode) => (value === null || value === undefined || value === "" ? "-" : value);
const hours = (value?: string | number | null) => (value === null || value === undefined || value === "" ? "-" : `${value} ชม.`);
const yesNo = (value?: boolean | null) => (value ? <Tag color="blue" className="!m-0">ใช่</Tag> : "ไม่");

const SectionTitle: React.FC<{ icon: React.ReactNode; color: string; background: string; children: React.ReactNode }> = ({
  icon,
  color,
  background,
  children,
}) => (
  <div className="flex items-center gap-2 text-base font-semibold">
    <span className="flex h-7 w-7 items-center justify-center rounded-md" style={{ color, background }}>
      {icon}
    </span>
    {children}
  </div>
);

/** ชื่อช่องอยู่บน ค่าอยู่ล่าง แสดงทุกช่องเสมอ ช่องที่ไม่มีข้อมูลแสดง "-" */
const Field: React.FC<{ label: string; wide?: boolean; strong?: boolean; color?: string; children?: React.ReactNode }> = ({
  label,
  wide,
  strong,
  color,
  children,
}) => (
  <div className={`min-w-0 ${wide ? "col-span-2" : ""}`}>
    <div style={{ color: MUTED }}>{label}</div>
    <div className={`mt-0.5 whitespace-pre-wrap break-words ${strong ? "text-base font-semibold" : ""}`} style={color ? { color } : undefined}>
      {show(children)}
    </div>
  </div>
);

/** ช่องกว้างเท่ากันทุกหัวข้อ เพื่อให้ค่าตรงแนวกันตั้งแต่บนลงล่าง */
const GRID_HALF = "grid grid-cols-2 gap-x-6 gap-y-3";

const Section: React.FC<{ title: React.ReactNode; children: React.ReactNode }> = ({ title, children }) => (
  <section className="min-w-0">
    {title}
    <div className="mt-3">{children}</div>
  </section>
);

export const OvertimeDetail: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  const calculate: calculateItem[] = data.calculate ?? [];
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-lg font-semibold">{show(data.fullname)}</span>
        <Tag color={statusColor(data.status)} className="!m-0 !text-sm">
          {overtimeStatusText(data.status)}
        </Tag>
        <span style={{ color: MUTED }}>
          วันที่สร้าง {formatDate(data.createdAt, true)} · ID: {data.overTimeID?.slice(-8)}
        </span>
      </div>

      <div className="mt-3 rounded-lg px-5 py-3" style={{ background: "#F0F9FE" }}>
        <div style={{ color: MUTED }}>รายละเอียดงาน</div>
        <div className="mt-0.5 whitespace-pre-wrap break-words text-base font-medium">{show(data.detailWork)}</div>
        <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-5">
          <Field label="วันที่ทำ OT" strong>{formatDate(data.dateStart)}</Field>
          <Field label="เวลาเริ่ม - สิ้นสุด" strong>{`${show(data.startTime)} - ${show(data.endTime)}`}</Field>
          <Field label="เวลารวม" strong>{hours(data.totalTime)}</Field>
          <Field label="เวลาพัก" strong>{hours(data.breakTime)}</Field>
          <Field label="เวลาทำงาน" strong color="#0077A8">{hours(data.workingTime)}</Field>
        </div>
      </div>

      <div className="mt-6 space-y-7">
        {/* หัวข้อที่คู่กันอยู่แถวเดียวกัน หัวข้อจึงอยู่ระดับเดียวกันเสมอ ไม่ว่าฝั่งไหนจะยาวกว่า */}
        <div className="grid gap-x-6 gap-y-7 md:grid-cols-2">
          <Section
            title={
              <SectionTitle icon={<FileTextOutlined />} color="#0077A8" background="#E0F4FD">
                ข้อมูลการทำงาน
              </SectionTitle>
            }>
            <div className={GRID_HALF}>
              <Field label="ประเภทการทำงาน">{partTimeTypeText[data.partTimeType] ?? data.partTimeType}</Field>
              <Field label="ประเภทวัน">{overtimeTypeDateText(data.typeDate)}</Field>
              <Field label="ลูกค้า" wide>{data.customerName}</Field>
            </div>
          </Section>
          <Section
            title={
              <SectionTitle icon={<CalculatorOutlined />} color="#B54708" background="#FEF0DC">
                การคำนวณค่าตอบแทน
              </SectionTitle>
            }>
            <div className="space-y-2">
              {calculate.map((row) => {
                const used = Number(row.timeRate) > 0;
                return (
                  <div
                    key={`${row.date}-${row.typeRate}`}
                    className="flex items-center justify-between gap-2 rounded-md px-3 py-2"
                    style={used ? { background: "#FFF6E5" } : { background: "#F9FAFB", color: MUTED }}>
                    <span>
                      <span className="font-medium">{row.typeRate === "overtime" ? "ล่วงเวลา" : "เวลาปกติ"}</span> · {overtimeTypeDateText(row.date)}
                    </span>
                    <span>
                      <span className="font-semibold">{row.timeRate} ชม.</span>{" "}
                      <span style={used ? { color: "#B54708", fontWeight: 600 } : undefined}>อัตราคูณ ×{row.rate}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </Section>
        </div>

        <div className="grid gap-x-6 gap-y-7 md:grid-cols-2">
          <Section
            title={
              <SectionTitle icon={<CarOutlined />} color="#6941C6" background="#F0EBFC">
                ข้อมูลการเดินทางและอื่นๆ
              </SectionTitle>
            }>
            <div className={GRID_HALF}>
              <Field label="เดินทางต่างจังหวัด">{yesNo(data.checkTravelUpCountry)}</Field>
              <Field label="ค้างคืน">{yesNo(data.checkOvernight)}</Field>
              <Field label="ใช้รถบริษัท">{yesNo(data.checkTravelByCompanyCar)}</Field>
              <Field label="ชื่อรถ">{data.carName}</Field>
              <Field label="ระยะทาง">{overtimeDistanceText(data)}</Field>
              <Field label="เบอร์โทรติดต่อ">{data.phoneNumber}</Field>
            </div>
          </Section>
          <Section
            title={
              <SectionTitle icon={<CheckCircleOutlined />} color="#067647" background="#DFF7E8">
                ข้อมูลการอนุมัติ
              </SectionTitle>
            }>
            <div className={GRID_HALF}>
              <Field label="ผู้อนุมัติ">{data.approvedUser}</Field>
              <Field label="วันที่อนุมัติ">{formatDate(data.approvedDate, true)}</Field>
              <Field label="หมายเหตุการอนุมัติ" wide>{data.approvedDetail}</Field>
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
};
