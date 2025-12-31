export interface Experience {
  id?: number;
  companyName: string;
  years: number;
}

export interface RegistrationModel {
  id?: number;
  name: string;
  email: string;
  address: string;
  qualification: string;
  technologies: string;
  experiences: Experience[];
}

export interface ApiResponse {
  response: boolean;
  result: string;
}

export interface PaginationData {
  data: RegistrationModel[];
  totalPages: number;
  totalRecords: number;
  currentPage: number;
  pageSize: number;
}