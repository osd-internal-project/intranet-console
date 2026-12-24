export interface IOverTimeForm {
  id?: number;
  overTimeID?: string;
  fullname: string;
  userId: string;
  dateStart?: Date | string;
  partTimeType?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  breakTime?: string | null;
  workingTime?: string | null;
  totalTime?: string | null;
  detailWork?: string | null;
  typeDate?: string | null;
  customerName?: string | null;
  checkTravelUpCountry?: boolean | null;
  checkOvernight?: boolean | null;
  checkTravelByCompanyCar?: boolean | null;
  carName?: string | null;
  carId?: string | null;
  checkDistance?: boolean | null;
  other?: string | null;
  phoneNumber?: string | null;
  status?: string | null;
  approvedDate?: Date | string | null;
  approvedUser?: string | null;
  approvedDetail?: string | null;
  calculate?: string | null;
  createdAt?: Date | string | null;
  updatedAt?: Date | string | null;
  type?: string;
}

export type OvertimeDistance = "gte350" | "lt350";

/** ตัวเลือกระยะทางของ OT ประเภท "ขับรถ" — gte350 บันทึกเป็น checkDistance = true, lt350 เป็น false */
export const OVERTIME_DISTANCE_OPTIONS: { value: OvertimeDistance; label: string }[] = [
  { value: "gte350", label: "ตั้งแต่ 350 กม. ขึ้นไป" },
  { value: "lt350", label: "น้อยกว่า 350 กม." },
];

/**
 * แปลงค่า checkDistance เป็นข้อความสำหรับแสดงผล ต้องตรงกับคอลัมน์ "ระยะทาง" ใน report-ot.service.ts
 * OT ประเภท "ทำงาน" ไม่มีช่องระยะทาง ยกเว้นรายการเก่าที่เคยติ๊กไว้
 */
export const overtimeDistanceText = (data: Pick<IOverTimeForm, "partTimeType" | "checkDistance">): string => {
  if (data.checkDistance === true) return "ตั้งแต่ 350 กม. ขึ้นไป";
  if (data.partTimeType !== "driving") return "-";
  return data.checkDistance === false ? "น้อยกว่า 350 กม." : "ไม่ระบุ";
};

/** สถานะ OT ที่ใช้ในระบบ — คำต้องตรงกับ STATUS_TEXT ใน report-ot.service.ts */
export const OVERTIME_STATUS_OPTIONS = [
  { value: "waiting", label: "รออนุมัติ" },
  { value: "approved", label: "อนุมัติแล้ว" },
  { value: "reject", label: "ไม่อนุมัติ" },
  { value: "cancel", label: "ยกเลิก" },
];

export const OVERTIME_TYPE_DATE_OPTIONS = [
  { value: "normal", label: "วันปกติ" },
  { value: "day-off", label: "วันหยุด" },
];

/** ค่าที่ไม่รู้จักแสดงตามเดิม ค่าว่างแสดง "-" */
const optionText = (options: { value: string; label: string }[], value?: string | null): string =>
  options.find((option) => option.value === value)?.label ?? (value || "-");

export const overtimeStatusText = (status?: string | null): string => optionText(OVERTIME_STATUS_OPTIONS, status);

export const overtimeTypeDateText = (typeDate?: string | null): string => optionText(OVERTIME_TYPE_DATE_OPTIONS, typeDate);
