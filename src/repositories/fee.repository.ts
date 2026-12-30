import {
    addDoc,
    collection,
    doc,
    getDoc,
    getDocs,
    query,
    runTransaction,
    where,
  } from "firebase/firestore";
  
  import { db } from "../firebase/firestore";
  
  import type {
    FeePayment,
    FeeRecord,
  } from "../features/fees/types/fee.types";
  
  const feesCollection = collection(db, "fees");
  
  const paymentsCollection = collection(
    db,
    "feePayments",
  );
  
  export function getMonthlyFeeId(
    studentId: string,
    month: number,
    year: number,
  ): string {
    return `${studentId}_${year}_${String(month).padStart(
      2,
      "0",
    )}`;
  }
  
  export async function getFees(): Promise<
    FeeRecord[]
  > {
    const snapshot = await getDocs(
      feesCollection,
    );
  
    return snapshot.docs.map((feeDoc) => ({
      id: feeDoc.id,
      ...feeDoc.data(),
    })) as FeeRecord[];
  }
  
  export async function getFeesByStudentId(
    studentId: string,
  ): Promise<FeeRecord[]> {
    const feesQuery = query(
      feesCollection,
      where("studentId", "==", studentId),
    );
  
    const snapshot = await getDocs(
      feesQuery,
    );
  
    return snapshot.docs.map((feeDoc) => ({
      id: feeDoc.id,
      ...feeDoc.data(),
    })) as FeeRecord[];
  }
  
  export async function getFeeById(
    feeId: string,
  ): Promise<FeeRecord | undefined> {
    const feeRef = doc(
      db,
      "fees",
      feeId,
    );
  
    const snapshot = await getDoc(
      feeRef,
    );
  
    if (!snapshot.exists()) {
      return undefined;
    }
  
    return {
      id: snapshot.id,
      ...snapshot.data(),
    } as FeeRecord;
  }
  
  export async function createPendingFee(
    fee: Omit<FeeRecord, "id">,
  ): Promise<FeeRecord> {
    const feeRef =
      await addDoc(
        feesCollection,
        fee,
      );

    return {
      id: feeRef.id,
      ...fee,
    };
  }
  
  export async function createMonthlyFee(
    studentId: string,
    studentName: string,
    monthlyFee: number,
    month: number,
    year: number,
  ): Promise<FeeRecord> {
    const feeId = getMonthlyFeeId(
      studentId,
      month,
      year,
    );
  
    const feeRef = doc(
      db,
      "fees",
      feeId,
    );
  
    const fee: Omit<FeeRecord, "id"> = {
      studentId,
      studentName,
      month,
      year,
      amountDue: monthlyFee,
      amountPaid: 0,
      status: "pending",
      source: "monthly",
    };
  
    return runTransaction(db, async (transaction) => {
      const existingFee = await transaction.get(feeRef);

      if (existingFee.exists()) {
        return {
          id: existingFee.id,
          ...existingFee.data(),
        } as FeeRecord;
      }

      transaction.set(feeRef, fee);

      return {
        id: feeId,
        ...fee,
      };
    });
  }
  
  export async function getPaymentsByFeeId(
    feeId: string,
  ): Promise<FeePayment[]> {
    const paymentsQuery = query(
      paymentsCollection,
      where("feeId", "==", feeId),
    );
  
    const snapshot = await getDocs(
      paymentsQuery,
    );
  
    return snapshot.docs.map(
      (paymentDoc) => ({
        id: paymentDoc.id,
        ...paymentDoc.data(),
      }),
    ) as FeePayment[];
  }
  
  export async function recordFeePayment(
    feeId: string,
    amount: number,
    paymentDate: string,
    paymentMethod: FeePayment["paymentMethod"],
    notes: string,
  ): Promise<FeePayment> {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("Payment amount must be greater than zero.");
    }

    const feeRef = doc(db, "fees", feeId);
    const paymentRef = doc(paymentsCollection);
    const transactionRef = doc(
      db,
      "transactions",
      paymentRef.id,
    );

    return runTransaction(db, async (transaction) => {
      const feeSnapshot = await transaction.get(feeRef);

      if (!feeSnapshot.exists()) {
        throw new Error("Fee record was not found.");
      }

      const fee = feeSnapshot.data() as Omit<FeeRecord, "id">;
      const outstanding = Math.max(
        fee.amountDue - fee.amountPaid,
        0,
      );

      if (amount > outstanding) {
        throw new Error(
          "Payment exceeds the remaining fee balance.",
        );
      }

      const amountPaid = fee.amountPaid + amount;
      const status: FeeRecord["status"] =
        amountPaid >= fee.amountDue
          ? "paid"
          : "partial";

      const payment: Omit<FeePayment, "id"> = {
        feeId,
        studentId: fee.studentId,
        amount,
        paymentDate,
        paymentMethod,
        notes,
      };

      transaction.update(feeRef, {
        amountPaid,
        status,
      });
      transaction.set(paymentRef, payment);
      transaction.set(transactionRef, {
        type: "income",
        category: "Student Fees",
        description: `Fee payment — ${fee.studentName}`,
        amount,
        date: paymentDate,
        paymentMethod,
        notes,
        feeId,
        feePaymentId: paymentRef.id,
      });

      return {
        id: paymentRef.id,
        ...payment,
      };
    });
  }
  
  export async function getPayments(): Promise<
    FeePayment[]
  > {
    const snapshot = await getDocs(
      paymentsCollection,
    );
  
    return snapshot.docs.map(
      (paymentDoc) => ({
        id: paymentDoc.id,
        ...paymentDoc.data(),
      }),
    ) as FeePayment[];
  }