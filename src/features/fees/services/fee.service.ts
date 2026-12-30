import {
  createPendingFee as createPendingFeeRepository,
  createMonthlyFee as createMonthlyFeeRepository,
  getFeeById as getFeeByIdRepository,
  getFees as getFeesRepository,
  getFeesByStudentId as getFeesByStudentIdRepository,
  getPayments as getPaymentsRepository,
  getPaymentsByFeeId as getPaymentsByFeeIdRepository,
  recordFeePayment as recordFeePaymentRepository,
} from "../../../repositories/fee.repository";
import type {
  FeePayment,
  FeeRecord,
} from "../types/fee.types";

export async function getFees(): Promise<
  FeeRecord[]
> {
  return getFeesRepository();
}

export async function getFeesByStudentId(
  studentId: string,
): Promise<FeeRecord[]> {
  return getFeesByStudentIdRepository(
    studentId,
  );
}

export async function getFeeById(
  feeId: string,
): Promise<FeeRecord | undefined> {
  return getFeeByIdRepository(feeId);
}

export async function getPaymentsByFeeId(
  feeId: string,
): Promise<FeePayment[]> {
  return getPaymentsByFeeIdRepository(
    feeId,
  );
}

export async function getPayments(): Promise<
  FeePayment[]
> {
  return getPaymentsRepository();
}

export async function createPendingFee(
  fee: Omit<FeeRecord, "id">,
): Promise<FeeRecord> {
  return createPendingFeeRepository({
    ...fee,
    source: "manual",
  });
}

export async function createMonthlyFee(
  studentId: string,
  studentName: string,
  monthlyFee: number,
  month: number,
  year: number,
): Promise<FeeRecord> {
  return createMonthlyFeeRepository(
    studentId,
    studentName,
    monthlyFee,
    month,
    year,
  );
}

export async function recordPayment(
  fee: FeeRecord,
  amount: number,
  paymentDate: string,
  paymentMethod: FeePayment["paymentMethod"],
  notes: string,
): Promise<FeePayment> {
  return recordFeePaymentRepository(
    fee.id,
    amount,
    paymentDate,
    paymentMethod,
    notes,
  );
}

export async function generateMonthlyFees(
  students: Array<{
    id: string;
    fullName: string;
    monthlyFee: number;
    status: string;
    isArchived?: boolean;
  }>,
): Promise<FeeRecord[]> {
  const today = new Date();

  const month =
    today.getMonth() + 1;

  const year =
    today.getFullYear();

  const existingFees =
    await getFeesRepository();

  const currentMonthFees =
    existingFees.filter(
      (fee) =>
        fee.month === month &&
        fee.year === year,
    );

  const existingStudentIds =
    new Set(
      currentMonthFees
        .filter(
          (fee) =>
            fee.source !== "manual",
        )
        .map(
          (fee) => fee.studentId,
        ),
    );

  const activeStudents =
    students.filter(
      (student) =>
        student.status === "active" &&
        student.isArchived !== true,
    );

  const missingStudents = activeStudents.filter(
    (student) => !existingStudentIds.has(student.id),
  );

  await Promise.all(
    missingStudents.map((student) =>
      createMonthlyFeeRepository(
        student.id,
        student.fullName,
        student.monthlyFee,
        month,
        year,
      ),
    ),
  );

  return getFeesRepository();
}