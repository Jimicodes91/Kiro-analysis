import { ProjectTypeMilestone } from "@/hooks/project-modules/milestones/use-all-get-project-type-milestones";
import { ProjectStatus } from "@/lib/constants";
import type { Contact } from "@/types/contact.types";
import type { ClientResponse } from "@/types/task.types";
import { QueryFunction, QueryKey } from "@tanstack/react-query";
import { AxiosRequestConfig, AxiosRequestHeaders, AxiosResponse, Method } from "axios";

export type CustomMethod = "get" | "put" | "delete" | "post" | "patch";

export interface SecureRequestProps<T = Record<string, unknown>> {
  method?: Method;
  url: string;
  body?: Record<string, unknown>;
  headers?: AxiosRequestHeaders;
  endpoint?: string;
  queryKey?: string | string[] | number[];
  showSuccessToast?: boolean;
  showFailureToast?: boolean;
  message?: string;
  queryFn?: QueryFunction<PylottResponseType<T>, QueryKey>;
  extraConfig?: AxiosRequestConfig<unknown> | undefined;
}

export interface RequestResponse<T = Record<string, unknown>> {
  queryFn?: QueryFunction<PylottResponseType<T>, QueryKey>;
}

export type PylottResponseType<D = Record<string, unknown>> = AxiosResponse<
  CredentialsServerResponseModel<D> & { message: string }
>;

export type CredentialsServerResponseModel<T> = T;

/** Standard server envelope returned in an Axios response body. */
export interface ApiResponse<T = unknown> {
  status: boolean;
  message: string;
  data: T;
}

export interface ResponseErrorType {
  message: string;
  name: string;
  data: { errors?: string[] };

  response: {
    data: {
      response_message: string;
      status: number;
      statusCode: number;
      message: string;
      details: string[];
      errors?: Record<string, unknown>;
      source: string;
    };
  };
}

export interface TaskDetails {
  id: string;
  created_at: string;
  updated_at: string;
  project_id: string;
  company_id: string;
  author_id: string;
  task_type_id: string;
  project_type_id: string;
  name: string;
  description: string;
  status: "in_progress" | "completed" | "pending";
  start_date: string;
  end_date: string;
  due_date?: string;
  is_visible_to_client: number;
  assignees: Author[];
  document: IDocument[];
  task_type: TaskTypeDetails;
  pipeline: ProjectType;
  company: {
    id: string;
    name: string;
  };
  task_category_type?: string;
  client_responses?: ClientResponse[];
}

export interface IDocument {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  company_id: string;
  project_id: string;
  document_type_id: string;
  name: string;
  task_id: string;
  note_id: string;
  type: string;
  description?: string;
  is_visible_to_client: number;
  issue_date?: string;
  expiry_date?: string;
  does_not_expire?: boolean;
  attachments: Attachment[];
}

export interface Attachment {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  document_id: string;
  media_url: string;
}

export interface EventDetails {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: unknown;
  project_id: string;
  company_id: string;
  event_type_id: string;
  created_by: string;
  name: string;
  start_datetime: string;
  end_datetime: string;
  description: string;
  venue: string;
  invites: string[];
  provider_identifier: unknown;
  is_visible_to_client: number;
  date: string;
  is_creator: boolean;
  is_attendee: boolean;
  user_response: unknown;
  attendance_stats: AttendanceStats;
}

export interface AttendanceStats {
  total: number;
  accepted: number;
  declined: number;
  tentative: number;
  no_response: number;
}

export interface NoteDetails {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  project_id: string;
  note_id: string;
  author_id: string;
  content: string;
  author: Author;
  /** Shown in the client portal when true. Notes are internal by default. */
  is_visible_to_client?: boolean | number;
}

export interface Author {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface CommentDetails {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  project_id: string;
  note_id: string;
  author_id: string;
  content: string;
  author: Author;
}

export interface Member {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  company_id: string;
  project_id: string;
  user_id: string;
  is_visible_to_client: number;
  added_by: string;
  user: User;
  creator: Creator;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface Creator {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface Setting {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  project_id: string;
  company_id: string;
  client_can_view_task: 0 | 1;
  client_can_view_notes: 0 | 1;
  client_can_view_documents: 0 | 1;
  client_can_view_activity: 0 | 1;
  client_can_view_event: 0 | 1;
  client_can_view_project_members: 0 | 1;
}

export interface DocumentTypeDetails {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  company_id: string;
  project_id: string;
  name: string;
  is_system: number;
  type: string;
  description: string;
  requires_expiry: boolean;
}

export interface EventTypeDetails {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  company_id: string;
  project_id: string;
  name: string;
  is_system: number;
  type: string;
  description: string;
}

export interface TaskTypeDetails {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  company_id: string;
  project_id: string;
  name: string;
  is_system: number;
  type: string;
  description: string;
}

export interface Activity {
  trails: Trail[];
  pagination: Pagination;
}

export interface Trail {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  company_id: string;
  user_id: string;
  project_id: string;
  name: string;
  description: string;
  entity: Entity;
  author: Author;
}

export interface Entity {
  id: string;
  description: string;
  name: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProjectDetails {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  client_id?: string;
  company_id: string;
  consultant_id?: string;
  milestone_id?: string;
  project_type_id: string;
  status: `${ProjectStatus}`;
  name: string;
  start_date: string;
  end_date: string;
  completed_at?: string;
  jurisdiction?: string;
  visa_required?: string;
  package?: string;
  form_data: ProjectFormData;
  documents?: string[];
  project_type: ProjectType;
  custom_fields?: string;
  milestone?: ProjectTypeMilestone;
  milestone_start_date?: string;
  client?: string;
  timeline: string;
  milestone_status: string;
  project_timeline: string;
  total_duration_days: number;
  form_fields: FormField[];
  setting: ProjectSettings;
}

export interface ProjectSettings {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: null;
  project_id: string;
  company_id: string;
  client_can_view_task: 0 | 1;
  client_can_view_notes: 0 | 1;
  client_can_view_documents: 0 | 1;
  client_can_view_activity: 0 | 1;
  client_can_view_event: 0 | 1;
  client_can_view_project_members: 0 | 1;
}
export interface FormField {
  id: string;
  name: string;
  type: string;
  is_required: number;
  value: unknown;
  slug: string;
}

export interface ProjectType {
  id: string;
  created_at: string;
  updated_at: string;
  company_id: string;
  name: string;
  slug: string;
  is_system: number;
}
export interface ProjectFormData {
  end_date: string;
  journey: string;
  post_code: string;
  start_date: string;
  description: string;
  nationality: string;
  phone_number: string;
  project_name: string;
  email_address: string;
  project_value: number;
  project_client: string[];
  resident_country: string;
  client_organization: string;
}

export interface CustomFields {
  tax_id: string;
  company_name: string;
  articles_file: string[];
  legal_structure: string;
  incorporation_date: string;
}

export interface UserDetails {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  email: string;
  pfp?: string;
  password: string;
  name?: string;
  role: string;
  company_id?: string;
  is_blocked: number;
  is_verified: number;
  timezone?: string;
  language: string;
  currency: string;
  is_active: number;
  last_login?: string;
  verification_token?: string;
  token_expires?: number;
  googleId?: string;
  refresh_token?: string;
  refresh_token_expires?: string;
  password_setup_token?: string;
  login_count: number;
  password_setup_token_expires?: string;
  status: "ACTIVE" | "INACTIVE" | "DISABLED";
}
export interface ContactDetails {
  id: string;
  created_at: string; // ISO 8601 string
  updated_at: string; // ISO 8601 string
  deleted_at: string; // ISO 8601 string
  name: string;
  email: string;
  phone: string;
  organization: string;
  address: string | null;
  active_projects: number;
  total_projects: number;
  no_of_projects: number | null;
  closed_projects: number | null;
  assigne: string | null;
  assigned_to: {
    id: string;
    name: string;
  }[];
}

export interface Pagination {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ContactData {
  contacts: Contact[];
  pagination: Pagination;
}

export interface FinanceDetails {
  amount_paid: string;
  client_name: string;
  created_at: string;
  deleted_at: string | null;
  has_paid: number; // likely 0 or 1 as number
  id: string;
  next_payment_due_date: string;
  organization_id: string;
  outstanding_balance: string;
  payment_date: string | null;
  payment_proof_url: string | null;
  payment_status: string | null;
  project_title: string;
  total_project_cost: string;
  updated_at: string;
}
export interface FinanceData {
  org_finance: FinanceDetails[];
  pagination: Pagination;
}

export interface PaymentHistory {
  amount_paid: string;
  client_name: string;
  created_at: string;
  deleted_at: string | null;
  has_paid: number;
  id: string;
  next_payment_due_date: string;
  organization_id: string;
  outstanding_balance: string;
  payment_date: string;
  payment_proof_url: string | null;
  payment_status: string;
  project_title: string;
  total_project_cost: string;
  updated_at: string;
}

export interface IndividualFinanceRecord {
  amount_paid: string;
  client_name: string;
  created_at: string;
  deleted_at: string | null;
  has_paid: number;
  id: string;
  lastPaymentDate: string;
  next_payment_due_date: string;
  organization_id: string;
  outstanding_balance: string;
  payment_date: string;
  payment_proof_url: string | null;
  payment_status: string;
  project_title: string;
  total_project_cost: string;
  updated_at: string;
  paymentHistory: PaymentHistory[];
}

export interface CompanyDetails {
  id: string;
  created_at: string;
  updated_at: string;
  name: string;
  industry_type: string;
  size: string;
  country: string;
  address: string;
  city: string;
  postal_code: string;
  admin_id: string;
  consultant_id: string;
  client_id: string;
  is_active: number;
  subscription_status: string;
  subscription_expiry_date: string;
  project_id: string;
  client_users: string;
  consultant_users: string;
  active_users_count: number;
}

export interface Feature {
  id: string;
  name: string;
  enabled: boolean;
  description: string;
}

export interface SubscriptionPlan {
  id: string;
  created_at: string;
  updated_at: string;
  name: string;
  display_name: string;
  price: string;
  price_per_seat: number;
  currency: string;
  features: Feature[];
  is_active: number;
}
interface Progress {
  days_to_completion: number;
  percentage_complete: number;
}

interface RecentProject {
  id: string;
  name: string;
  status: string;
  start_date: string;
  expected_end_date: string;
  milestone_id: string;
  milestone_name: string;
  progress: Progress;
  company: string;
}

interface TopPipeline {
  id: string;
  name: string;
  project_count: number;
  active_project_count: number;
  completion_days: number;
}

interface TopClient {
  client_id: string;
  client_name: string;
  company_name: string;
  project_count: number;
  active_project_count: number;
}

interface ProjectReport {
  total: number;
  completed: number;
  in_progress: number;
  current_month_count: number;
  last_month_count: number;
  percentage_increase: number;
}

interface TaskReport {
  total: number;
  completed: number;
  in_progress: number;
  overdue: number;
  pending: number;
}

export interface DashboardData {
  project_report: ProjectReport;
  task_report: TaskReport;
  recent_projects: RecentProject[];
  top_pipeline: TopPipeline[];
  top_clients: TopClient[];
}
