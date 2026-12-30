export const HOUSE_STATUS = {
  NOT_STARTED: "NOT_STARTED",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
} as const;

export type HouseStatus = (typeof HOUSE_STATUS)[keyof typeof HOUSE_STATUS];

export interface HouseRoom {
  name: string;
  _id: string;
}

export interface HouseFloor {
  name: string;
  rooms: HouseRoom[];
  _id: string;
}

export interface House {
  _id: string;
  singletonKey: string;
  name: string;
  location?: string;
  startDate: string;
  status: HouseStatus;
  floors: HouseFloor[];
  budgetMin: number;
  budgetMax: number;
  currentStageId?: string | null;
  workingBudget?: number;
  createdAt: string;
  updatedAt: string;
}

export interface HouseResponse {
  success: boolean;
  message: string;
  data: House;
}

export type InitializeHouseRequest = Record<string, never>;

export interface UpdateHouseRequest {
  name?: string;
  location?: string;
  status?: HouseStatus;
  startDate?: string;
  floors?: Array<{ name: string; rooms: Array<{ name: string }> }>;
  budgetMin?: number;
  budgetMax?: number;
  workingBudget?: number | null;
  currentStageId?: string | null;
}

export interface UpdateCurrentStageRequest {
  stageId: string | null;
}
