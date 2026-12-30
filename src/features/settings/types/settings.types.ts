export interface AcademySettings {
  academyName: string;
  phone: string;
  email: string;
  address: string;
  currency: string;
  academicYear: string;
  defaultFee: string;
  feeReminders: boolean;
  attendanceReminders: boolean;
}

export const defaultAcademySettings: AcademySettings = {
  academyName: "AcademyERP",
  phone: "",
  email: "",
  address: "",
  currency: "INR",
  academicYear: "2026-27",
  defaultFee: "3000",
  feeReminders: true,
  attendanceReminders: true,
};
