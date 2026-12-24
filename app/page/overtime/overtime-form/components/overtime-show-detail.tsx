import React from "react";

export interface props {
  startTime?: string;
  endTime?: string;
}

const toHours = (time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  return hour + minute / 60;
};

// ต้องตรงกับ calculateBreakTime ใน intranet-service/services/intranet/src/overtime/manage-cal
const breakHours = (duration: number) => (duration > 9 ? 1.5 : duration >= 5 ? 1 : duration > 4 ? 0.5 : 0);

export const OvertimeShowDetail: React.FC<props> = ({ startTime, endTime }) => {
  const isReady = !!startTime && !!endTime && startTime !== endTime;
  // เวลาออกน้อยกว่าเวลาเข้า นับเป็นการทำงานข้ามไปวันถัดไป
  const difference = isReady ? toHours(endTime) - toHours(startTime) : 0;
  const duration = difference < 0 ? difference + 24 : difference;
  const breakTime = breakHours(duration);

  return (
    <div className="box-border h-full rounded-lg bg-blue-50 p-4">
      <div className="mb-2 font-medium">คำนวณเวลา</div>
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "ทั้งหมด", value: duration },
          { label: "พัก", value: breakTime },
          { label: "สุทธิ", value: duration - breakTime },
        ].map((item) => (
          <div key={item.label}>
            <div className="text-xs text-gray-500">{item.label}</div>
            <div className="font-medium">{isReady ? `${item.value} ชม.` : "-"}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
