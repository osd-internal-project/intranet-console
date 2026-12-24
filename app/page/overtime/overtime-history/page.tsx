"use client";
import React, { useEffect, useState } from "react";
import { Breadcrumb, Card, Divider, Form, Modal, Result, TablePaginationConfig } from "antd";
import { DEFAULT_SEARCH, FilterOverTimeHistory, OvertimeSearch } from "./components/filter";
import { useId24 } from "@/components/drivers/id24/Id24Provider";
import { loadAppConfig } from "@/app/config/app-config";
import OverTimeServices from "@/app/services/overtime.service";
import { IOverTimeForm } from "@/app/common/overtime";
import TableOvertimeHistory from "./components/table";
import { ExclamationCircleFilled } from "@ant-design/icons";
import { useUserAccess } from "@/app/config/userContext";
import { saveAs } from "file-saver";
import dayjs from "dayjs";
import { formatDate } from "./components/detail-view";
import { ModalOvertimeHistory } from "./components/modal";

import { ApiError } from "@/app/lib/axios/error-interceptor";
import { notifyError, notifySuccess } from "@/app/utils/message";
const OvertimeHistory = () => {
  const { id24Axios } = useId24();
  const { roleCodes: sideMenuGroups, accessRole } = useUserAccess();
  // ต้องตรงกับ rule ของเมนู overtime/overtime-history ใน app/config/menu.tsx
  const canViewPage = accessRole(["header", "admin", "hr"]);
  // ขอบเขตต้องตรงกับ FULL_ACCESS_ROLES ใน report-ot.service.ts เพื่อให้ตารางเท่ากับ Excel
  const canViewAll = accessRole(["hr", "admin"]);
  const baseUrlIntra = id24Axios(loadAppConfig().NEXT_PUBLIC_API_BASE_URL_INTRANET);
  const baseUrlReport = id24Axios(loadAppConfig().NEXT_PUBLIC_API_BASE_URL_REPORT);
  const [filterForm] = Form.useForm();
  const [loading, setLoading] = useState<boolean>(true);
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [params, setParams] = useState<OvertimeSearch>(DEFAULT_SEARCH);
  const [pagination, setPagination] = useState<TablePaginationConfig>({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [dataResource, setDataResource] = useState<{ data: IOverTimeForm[]; total: number }>({ data: [], total: 0 });
  const [selected, setSelected] = useState<IOverTimeForm | null>(null);

  // กฎเดียวกับ update ใน overtime.service.ts ฝั่ง API
  const canApprove = (record: IOverTimeForm) => record.status === "waiting";
  const canReject = (record: IOverTimeForm) => record.status === "waiting" || (record.status === "approved" && canViewAll);

  useEffect(() => {
    if (!canViewPage) return;
    // ผลของการค้นหาเก่าที่ตอบช้ากว่าต้องไม่ทับผลล่าสุด
    let stale = false;
    const fetchData = async () => {
      setLoading(true);
      try {
        const skip = (Number(pagination.current) - 1) * Number(pagination.pageSize);
        const take = Number(pagination.pageSize);
        const service = OverTimeServices(baseUrlIntra);
        const find = canViewAll ? service.findManyHr : service.findMany;
        const overtime = await find(skip, take, params);
        if (!stale) setDataResource({ data: overtime.data, total: overtime.total });
      } catch (error) {
        console.error("Error fetching overtime data:", error);
        if (!stale) notifyError(error, "overtime.load");
      } finally {
        if (!stale) setLoading(false);
      }
    };
    fetchData();
    return () => {
      stale = true;
    };
  }, [params, pagination.current, pagination.pageSize, reloadKey, canViewPage, canViewAll]);

  const reload = () => setReloadKey((key) => key + 1);

  const handleExport = async () => {
    try {
      const response = await OverTimeServices(baseUrlReport).exportReport({
        search: params,
      });
      const blob = new Blob([response], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      saveAs(blob, `รายงานการทำงานล่วงเวลา-${dayjs(new Date()).format("YYYYMMDDHHmmss")}.xlsx`);
      notifySuccess("report.export");
    } catch (error) {
      notifyError(error, "report.export");
    }
  };

  const onSearch = (value: Partial<OvertimeSearch>) => {
    setParams((current) => ({ ...current, ...value }));
    setPagination((current) => ({ ...current, current: 1 }));
  };

  const onClear = () => {
    filterForm.resetFields(["status", "fullname", "dateStart", "typeDate"]);
    onSearch({ status: undefined, fullname: undefined, dateStart: undefined, typeDate: undefined });
  };

  const changePagination = (page: TablePaginationConfig) => {
    setPagination({ ...page });
  };

  const updateStatus = async (record: IOverTimeForm, type: "approved" | "reject" | "cancel", approvedDetail: string) => {
    const action = type === "cancel" ? "overtime.cancel" : type === "reject" ? "overtime.reject" : "overtime.approve";
    try {
      await OverTimeServices(baseUrlIntra).update(record.overTimeID as string, type, approvedDetail);
      notifySuccess(action);
    } catch (error) {
      notifyError(error, action);
      // 409 = มีคนดำเนินการไปแล้ว ข้อมูลบนจอเก่า จึงปิดหน้าต่างและโหลดใหม่ ส่วนกรณีอื่นคงสิ่งที่กรอกไว้
      if (!(error instanceof ApiError && error.status === 409)) return;
    }
    setSelected(null);
    reload();
  };

  const recordText = (record: IOverTimeForm) => `คำขอ OT ของ ${record.fullname} วันที่ ${formatDate(record.dateStart)}`;

  const onCancelRecord = (record: IOverTimeForm) => {
    Modal.confirm({
      title: "ยืนยันยกเลิกคำขอ OT",
      icon: <ExclamationCircleFilled />,
      content: `${recordText(record)} ยกเลิกแล้วจะเปลี่ยนกลับไม่ได้`,
      okText: "ยกเลิกคำขอ",
      okButtonProps: { danger: true },
      cancelText: "กลับ",
      onOk: () => updateStatus(record, "cancel", ""),
    });
  };

  const onFinishDelete = (record: IOverTimeForm) => {
    Modal.confirm({
      title: "ยืนยันลบคำขอ OT",
      icon: <ExclamationCircleFilled />,
      content: `${recordText(record)} ลบแล้วกู้คืนไม่ได้`,
      okText: "ลบ",
      okButtonProps: { danger: true },
      cancelText: "กลับ",
      onOk: async () => {
        try {
          await OverTimeServices(baseUrlIntra).delete(record.overTimeID as string);
          notifySuccess("overtime.delete");
          reload();
        } catch (error) {
          notifyError(error, "overtime.delete");
        }
      },
    });
  };

  return (
    <div>
      <div className="mb-4">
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
              title: <span>รายละเอียดการทำงานล่วงเวลา</span>,
            },
          ]}
        />
      </div>
      <Divider orientation="left" orientationMargin="0">
        <div className="title-page-font max-md:!text-xl max-md:whitespace-normal">{`ตารางรายละเอียดการทำงานล่วงเวลา`}</div>
      </Divider>
      {!canViewPage ? (
        <Card>
          <Result status="403" title="403" subTitle="คุณไม่มีสิทธิ์เข้าถึงหน้านี้" />
        </Card>
      ) : (
      <div>
        <Card>
          <FilterOverTimeHistory
            filterForm={filterForm}
            search={params}
            total={dataResource.total}
            onSearch={onSearch}
            onClear={onClear}
            handleExport={handleExport}
          />
          <TableOvertimeHistory
            dataResource={dataResource}
            loading={loading}
            pagination={pagination}
            changePagination={changePagination}
            canApprove={canApprove}
            canReject={canReject}
            canDelete={sideMenuGroups.includes("hr")}
            handleOpenModal={setSelected}
            onCancelRecord={onCancelRecord}
            onFinishDelete={onFinishDelete}
          />
        </Card>
      </div>
      )}
      {selected ? (
        <ModalOvertimeHistory
          data={selected}
          canApprove={canApprove(selected)}
          canReject={canReject(selected)}
          onClose={() => setSelected(null)}
          onSubmit={updateStatus}
        />
      ) : null}
    </div>
  );
};

export default OvertimeHistory;
