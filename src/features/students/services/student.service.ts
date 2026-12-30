import {
  createStudent as createStudentRepository,
  getStudentById as getStudentByIdRepository,
  getStudents as getStudentsRepository,
  updateStudent as updateStudentRepository,
} from "../../../repositories/student.repository";



import type {
  CreateStudentInput,
  Student,
  UpdateStudentInput,
} from "../../students/types/student.types";

export async function getStudents(): Promise<Student[]> {
  return getStudentsRepository();
}

export async function getStudentById(
  id: string,
): Promise<Student | undefined> {
  return getStudentByIdRepository(id);
}

export async function createStudent(
  input: CreateStudentInput,
): Promise<Student> {
  return createStudentRepository(input);
}

export async function updateStudent(
  id: string,
  data: UpdateStudentInput,
): Promise<void> {
  await updateStudentRepository(id, data);
}

export async function archiveStudent(
  id: string,
  archived: boolean,
): Promise<void> {
  await updateStudentRepository(id, {
    isArchived: archived,
  });
}