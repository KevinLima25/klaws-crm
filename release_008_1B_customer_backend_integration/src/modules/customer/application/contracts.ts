import type { CustomerStatus, CustomerSummary } from "../types";

export interface CustomerSearchInput {
  enrollment?: string;
  cpf?: string;
  phone?: string;
  email?: string;
  name?: string;
  externalId?: string;
  limit?: number;
  offset?: number;
}

export interface CustomerRepository {
  search(input: CustomerSearchInput): Promise<CustomerSummary[]>;
  getById(id: string): Promise<unknown | null>;
  create(input: {
    fullName: string;
    socialName?: string;
    cpf?: string;
    birthDate?: string;
    sourceSystem: string;
    idempotencyKey?: string;
  }): Promise<{ customerId: string }>;
  createEnrollment(input: {
    customerId: string;
    enrollmentNumber: string;
    status: string;
    sourceSystem: string;
    externalId?: string;
    idempotencyKey?: string;
  }): Promise<{ enrollmentId: string }>;
  changeStatus(input: {
    customerId: string;
    nextStatus: CustomerStatus;
    reason: string;
    actorEmployeeId: string;
    sourceSystem: string;
  }): Promise<void>;
}

export interface CustomerAuthorizationService {
  assertMayReadCustomer(actorEmployeeId: string, customerId: string): Promise<void>;
  assertMayCreateCustomer(actorEmployeeId: string): Promise<void>;
  assertMayEditCustomer(actorEmployeeId: string, customerId: string): Promise<void>;
  assertMayViewTimeline(actorEmployeeId: string, customerId: string): Promise<void>;
  assertMayChangeStatus(actorEmployeeId: string, customerId: string): Promise<void>;
  assertMayAttachDocument(actorEmployeeId: string, customerId: string): Promise<void>;
}

export interface CustomerDocumentStorage {
  upload(input: {
    customerId: string;
    fileName: string;
    mimeType: string;
    bytes: Uint8Array;
  }): Promise<{
    driveFileId: string;
    driveFolderId: string;
    sizeBytes: number;
    sha256: string;
  }>;
}
