import {
  collection,
  doc,
  getDocs,
  runTransaction,
} from "firebase/firestore";

import { db } from "../firebase/firestore";
import type { HostelAllocation } from "../features/hostel/types/hostel.types";

const allocationsCollection = collection(
  db,
  "hostelAllocations",
);

function getBedRef(
  roomNumber: string,
  bedNumber: string,
) {
  return doc(
    db,
    "hostelBeds",
    `${roomNumber}_${bedNumber}`,
  );
}

export async function getAllocations(): Promise<HostelAllocation[]> {
  const snapshot = await getDocs(allocationsCollection);

  return snapshot.docs
    .map(
      (allocationDoc) =>
        ({
          id: allocationDoc.id,
          ...allocationDoc.data(),
        }) as HostelAllocation,
    )
    .sort((first, second) =>
      second.allocationDate.localeCompare(
        first.allocationDate,
      ),
    );
}

export async function allocateStudent(
  allocation: HostelAllocation,
): Promise<HostelAllocation> {
  const allocationRef = doc(
    allocationsCollection,
    allocation.id,
  );
  const bedRef = getBedRef(
    allocation.roomNumber,
    allocation.bedNumber,
  );
  const allocationData: Omit<
    HostelAllocation,
    "id"
  > = {
    studentId: allocation.studentId,
    studentName: allocation.studentName,
    batch: allocation.batch,
    roomNumber: allocation.roomNumber,
    bedNumber: allocation.bedNumber,
    allocationDate: allocation.allocationDate,
    status: allocation.status,
  };

  await runTransaction(db, async (transaction) => {
    const bedSnapshot = await transaction.get(bedRef);

    if (bedSnapshot.exists()) {
      throw new Error("This bed is already occupied.");
    }

    transaction.set(allocationRef, allocationData);
    transaction.set(bedRef, {
      allocationId: allocation.id,
      studentId: allocation.studentId,
      roomNumber: allocation.roomNumber,
      bedNumber: allocation.bedNumber,
    });
  });

  return allocation;
}

export async function vacateStudent(
  allocationId: string,
): Promise<boolean> {
  const allocationRef = doc(
    db,
    "hostelAllocations",
    allocationId,
  );

  return runTransaction(db, async (transaction) => {
    const allocationSnapshot =
      await transaction.get(allocationRef);

    if (!allocationSnapshot.exists()) {
      return false;
    }

    const allocation = allocationSnapshot.data() as Omit<
      HostelAllocation,
      "id"
    >;

    if (allocation.status !== "occupied") {
      return false;
    }

    const bedRef = getBedRef(
      allocation.roomNumber,
      allocation.bedNumber,
    );
    const bedSnapshot = await transaction.get(bedRef);

    transaction.update(allocationRef, {
      status: "vacated",
    });

    if (
      bedSnapshot.exists() &&
      bedSnapshot.data().allocationId === allocationId
    ) {
      transaction.delete(bedRef);
    }

    return true;
  });
}
