"use client";
import { Breadcrumb, Button, Card, Checkbox, Col, DatePicker, Divider, Form, Input, Modal, Row, Select } from "antd";
import { useContext, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "antd/es/form/Form";
import TextArea from "antd/es/input/TextArea";
import dayjs from "dayjs";
import LeaveManagementServices from "../../../services/leave-management.service";
import { UserContectType, UserContext } from "@/app/config/userContext";
import { useId24 } from "@/components/drivers/id24/Id24Provider";
import { loadAppConfig } from "@/app/config/app-config";
import { OvertimeShowDetail } from "./components/overtime-show-detail";
import OverTimeServices from "@/app/services/overtime.service";
import { ExclamationCircleFilled } from "@ant-design/icons";
import { MaCarServices } from "@/app/services/ma-car.service";
import { OVERTIME_DISTANCE_OPTIONS } from "@/app/common/overtime";
import { notifyError, notifySuccess } from "@/app/utils/message";
dayjs.locale("th");

const PART_TIME_TYPE_OPTIONS = [
  { value: "working", label: "ทำงาน" },
  { value: "driving", label: "ขับรถ" },
];

/** ให้พิมพ์ค้นหาเวลาได้ทั้ง "18:30" และ "1830" */
const filterTime = (input: string, option?: { label: string }) =>
  (option?.label ?? "").replace(":", "").startsWith(input.replace(/[:.\s]/g, ""));

export default function OverTimePage() {
  const [createForm] = useForm();
  const navigate = useRouter();
  const searchParams = useSearchParams();
  const date = searchParams.get("date") as string;
  const { user } = useContext(UserContext) as UserContectType;
  const { id24Axios } = useId24();
  const baseUrlIntranet = id24Axios(loadAppConfig().NEXT_PUBLIC_API_BASE_URL_INTRANET);
  const [loading, setLoading] = useState<boolean>(true);
  const [getHeader, setHeader] = useState<any[]>([]);
  const [getCar, setCar] = useState<any[]>([]);
  const [getcarName, setCarName] = useState<string>("");
  const [getSelectCar, setSelectCar] = useState<boolean>(false);
  const partTimeType = Form.useWatch("partTimeType", createForm);
  const startTime = Form.useWatch("startTime", createForm);
  const endTime = Form.useWatch("endTime", createForm);
  const isDriving = partTimeType === "driving";
  const requesterName = user ? `${user.firstNameTh} ${user.lastNameTh}` : "";
  const approverNames = getHeader.map((header: any) => `คุณ ${header.firstNameTh} ${header.lastNameTh}`).join(", ");
  const [getTime, setTime] = useState<{ value: string; label: string; key: string }[]>([]);

  useEffect(() => {
    if (user && loading) {
      const parsedDate = date && dayjs(date).isValid() ? dayjs(date).startOf("day") : dayjs().startOf("day");
      createForm.setFieldsValue({
        startDate: parsedDate,
        startTime: "18:00",
        endTime: "19:00",
      });
    }
    if (user && user.userId && loading) {
      fetchData();
    }
    TimeOptions();
  }, [user, loading]);

  const fetchData = async () => {
    const HeaderGroup = await LeaveManagementServices(baseUrlIntranet).getHeader();
    setHeader(HeaderGroup);
    const resCar: any = await MaCarServices(baseUrlIntranet).getMaCarQuery();
    setCar(resCar);
    setLoading(false);
  };

  // ระยะทางผูกกับประเภท จึงต้องล้างเมื่อเปลี่ยนประเภท ไม่ให้ค่าเดิมค้าง
  const handleTypeChange = () => {
    createForm.resetFields(["distanceRange"]);
  };

  const onFinish = async (values: any) => {
    const res = {
      dateStart: dayjs(values.startDate).toISOString(),
      startTime: values.startTime,
      endTime: values.endTime,
      fullname: requesterName,
      userId: user?.userId,
      customerName: values.customerName,
      detailWork: values.detailWork,
      partTimeType: values.partTimeType,
      phoneNumber: user?.phoneNumber,
      checkTravelUpCountry: values.extension ? values.extension.includes("checkTravelUpCountry") : null,
      checkOvernight: values.extension ? values.extension.includes("checkOvernight") : null,
      checkTravelByCompanyCar: values.extension ? values.extension.includes("checkTravelByCompanyCar") : null,
      checkDistance: values.partTimeType === "driving" ? values.distanceRange === "gte350" : null,
      ...(Array.isArray(values.extension) && values.extension.includes("checkTravelByCompanyCar") ? { carId: values?.carName } : null),
      ...(Array.isArray(values.extension) && values.extension.includes("checkTravelByCompanyCar") ? { carName: getcarName } : null),
    };

    Modal.confirm({
      title: "ยืนยันส่งคำขอ OT",
      icon: <ExclamationCircleFilled />,
      okText: "ส่งคำขอ",
      cancelText: "กลับไปแก้ไข",
      content: (
        <div>
          <div>ประเภท: {PART_TIME_TYPE_OPTIONS.find((option) => option.value === values.partTimeType)?.label}</div>
          {values.partTimeType === "driving" ? (
            <div>ระยะการเดินทาง: {OVERTIME_DISTANCE_OPTIONS.find((option) => option.value === values.distanceRange)?.label}</div>
          ) : null}
          <div>
            วันที่ {dayjs(values.startDate).format("DD/MM/YYYY")} เวลา {values.startTime} - {values.endTime}
          </div>
          <div>ลูกค้า: {values.customerName}</div>
        </div>
      ),
      onOk: async () => {
        try {
          const resultCreate: any = await OverTimeServices(baseUrlIntranet).create(res);
          if (resultCreate.status === 200) {
            notifySuccess("overtime.create");
            setHeader([]);
            setCarName("");
            setSelectCar(false);
            navigate.push(`${window.location.origin}/page/overtime/overtime-calendar`);
          }
        } catch (error) {
          notifyError(error, "overtime.create");
        }
      },
      onCancel() {
        console.log("Cancel");
      },
    });
  };

  const handleSelectCar = async (value: any) => {
    value.includes("checkTravelByCompanyCar") ? setSelectCar(true) : setSelectCar(false);
  };

  const handleUseCar = async (value: string) => {
    setCarName("");
    const data = getCar.find((events: any) => events.carId === value);
    setCarName(data?.carName ?? "");
  };

  const TimeOptions = () => {
    const timeOptions = [];
    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m += 30) {
        const hour = h.toString().padStart(2, "0");
        const minute = m.toString().padStart(2, "0");
        const time = `${hour}:${minute}`;
        timeOptions.push({ value: time, label: time, key: time });
      }
    }
    setTime(timeOptions);
  };

  return (
    <Row gutter={[8, 8]}>
      <Col span={24}>
        <Breadcrumb
          items={[
            {
              href: "/page",
              title: <span>หน้าหลัก</span>,
            },
            {
              title: <span>Over Time</span>,
            },
            {
              title: <span>แบบฟอร์มขอเบิกค่าทำงานล่วงเวลา</span>,
            },
          ]}
        />
      </Col>
      <Divider orientation="left" orientationMargin="0">
        <div className="title-page-font max-md:!text-xl">{`แบบฟอร์มขอเบิกค่าทำงานล่วงเวลา`}</div>
      </Divider>
      <Col span={24} className=" flex space-x-4">
        <Card className="w-full max-w-[1680px]">
          <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3 xl:grid-cols-4">
            <div className="rounded-lg bg-gray-50 p-4 lg:col-span-2 xl:col-span-3">
              <div className="mb-2 font-medium">ข้อมูลผู้ขอ</div>
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                {[
                  { label: "ชื่อ - สกุล", value: requesterName },
                  { label: "ตำแหน่ง", value: user?.masterPosition?.nameEn },
                  { label: "เบอร์โทรศัพท์", value: user?.phoneNumber },
                  { label: "วันที่ทำรายการ", value: dayjs().format("DD/MM/YYYY") },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="text-xs text-gray-500">{item.label}</div>
                    <div className="break-words">{item.value || "-"}</div>
                  </div>
                ))}
                <div className="col-span-2 xl:col-span-4">
                  <div className="text-xs text-gray-500">เรียน (ผู้อนุมัติ)</div>
                  <div className="break-words">{approverNames || "-"}</div>
                </div>
              </div>
            </div>
            <div className="hidden lg:block">
              <OvertimeShowDetail startTime={startTime} endTime={endTime} />
            </div>
          </div>
          <Form layout="vertical" form={createForm} onFinish={onFinish} scrollToFirstError>
            <div className="grid w-full grid-cols-1 gap-x-4 md:grid-cols-2 xl:grid-cols-4">
              <Form.Item label="ประเภท" name="partTimeType" rules={[{ required: true, message: "กรุณาเลือกประเภท" }]}>
                <Select placeholder="เลือกประเภท" onChange={handleTypeChange} options={PART_TIME_TYPE_OPTIONS} />
              </Form.Item>
              {isDriving ? (
                <Form.Item
                  label="ระยะการเดินทาง"
                  name="distanceRange"
                  rules={[{ required: true, message: "กรุณาเลือกระยะการเดินทาง" }]}
                >
                  <Select placeholder="เลือกระยะการเดินทาง" options={OVERTIME_DISTANCE_OPTIONS} />
                </Form.Item>
              ) : null}
              <Form.Item
                className={isDriving ? "md:col-span-2" : "xl:col-span-3"}
                label="ชื่อลูกค้า"
                name="customerName"
                rules={[{ required: true, message: "กรุณากรอกชื่อลูกค้า" }]}
              >
                <Input maxLength={250} placeholder="กรอกชื่อลูกค้า" />
              </Form.Item>
              <Form.Item
                className="md:col-span-2"
                name="startDate"
                label="วันที่ทำ OT"
                rules={[{ required: true, message: "กรุณาเลือกวันที่" }]}
              >
                <DatePicker className="w-full" format="DD/MM/YYYY" placeholder="เลือกวันที่" />
              </Form.Item>
              <Form.Item name="startTime" label="เวลาเข้า" rules={[{ required: true, message: "กรุณาเลือกเวลาเข้า" }]}>
                <Select showSearch filterOption={filterTime} allowClear placeholder="เลือกเวลาเข้า" options={getTime} />
              </Form.Item>
              <Form.Item
                name="endTime"
                label="เวลาออก"
                dependencies={["startTime"]}
                rules={[
                  { required: true, message: "กรุณาเลือกเวลาออก" },
                  ({ getFieldValue }) => ({
                    validator: (_, value) =>
                      value && value === getFieldValue("startTime")
                        ? Promise.reject(new Error("เวลาออกต้องไม่ตรงกับเวลาเข้า"))
                        : Promise.resolve(),
                  }),
                ]}
              >
                <Select showSearch filterOption={filterTime} allowClear placeholder="เลือกเวลาออก" options={getTime} />
              </Form.Item>
              <Form.Item className="md:col-span-2 xl:col-span-4" label="รายละเอียด" name="detailWork">
                <TextArea autoSize={{ minRows: 3 }} placeholder="อธิบายงานที่ทำ" />
              </Form.Item>
              <Form.Item className="md:col-span-2 xl:col-span-4" name="extension" label="เพิ่มเติม">
                <Checkbox.Group onChange={handleSelectCar}>
                  <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-6">
                    <Checkbox value="checkTravelUpCountry">เดินทางต่างจังหวัด</Checkbox>
                    <Checkbox value="checkOvernight">มีการค้างคืน</Checkbox>
                    <Checkbox value="checkTravelByCompanyCar">เดินทางด้วยรถบริษัท</Checkbox>
                  </div>
                </Checkbox.Group>
              </Form.Item>
              {getSelectCar ? (
                <Form.Item className="md:col-span-2" name="carName" label="รถบริษัท">
                  <Select
                    placeholder="เลือกรถ"
                    allowClear
                    onChange={handleUseCar}
                    options={getCar.map((event: any) => {
                      return { value: event.carId, label: event.carName };
                    })}
                  />
                </Form.Item>
              ) : null}
              {/* จอเล็กการ์ดด้านบนอยู่ไกลช่องเวลา จึงแสดงสรุปเวลาไว้ท้ายฟอร์มแทน */}
              <div className="mb-6 md:col-span-2 lg:hidden">
                <OvertimeShowDetail startTime={startTime} endTime={endTime} />
              </div>
              <div className="flex justify-end gap-2 md:col-span-2 xl:col-span-4">
                <Button
                  onClick={() => {
                    navigate.push(`${window.location.origin}/page/overtime/overtime-calendar`);
                    createForm.resetFields();
                  }}
                >
                  กลับ
                </Button>
                <Button htmlType="submit" type="primary">
                  ส่งคำขอ OT
                </Button>
              </div>
            </div>
          </Form>
        </Card>
      </Col>
      <Col span={24}></Col>
    </Row>
  );
}
