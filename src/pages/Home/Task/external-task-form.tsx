import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import Heading from "@/components/ui/heading";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import useAvailableAssignees from "@/hooks/project-modules/tasks/use-available-assignees";
import useCreateProjectTask from "@/hooks/project-modules/tasks/use-create-project-task";
import { cn, getSelectableDate, getUTCISODateFormat, safeFormatDate } from "@/lib/utils";
import { TaskCategory } from "@/types/task.types";
import { yupResolver } from "@hookform/resolvers/yup";
import { CalendarIcon, Check, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { IoArrowBack } from "react-icons/io5";
import { useNavigate, useSearchParams } from "react-router-dom";
import * as yup from "yup";
import TypeFieldsSection from "./type-fields";

export const EXTERNAL_CATEGORY_TYPES = [
  { value: "signing", label: "Signing" },
  { value: "information_request", label: "Provide Information" },
  { value: "document_upload", label: "Document Upload" },
  { value: "task", label: "General Task" },
  { value: "complete_form", label: "Complete Form" },
] as const;

/**
 * Task types whose configuration block already contains its own Description box
 * (saved to the task `description`). The top-level Description is removed for these.
 */
const TYPES_WITH_OWN_DESCRIPTION: string[] = ["document_upload", "information_request"];

export const externalTaskSchema = yup.object({
  end_date: yup.date().required("Due date is required"),
  client_ids: yup.array().of(yup.string().required()).min(1, "At least one client is required").required("Clients are required"),
  task_category_type: yup.string().required("Task type is required"),
  description: yup.string().trim().optional(),
  form_config: yup.object().optional(),
});

type ExternalFormData = yup.InferType<typeof externalTaskSchema>;

/**
 * Pure mapping from validated external-task form data to the create-task payload.
 * Extracted so the payload mapping can be tested deterministically (Property 5).
 *
 * The selected `task_category_type` persists unchanged, the due date, assigned
 * clients, and description are carried through, and `form_config` is only added
 * when it holds at least one key (so `complete_form` requires no form config).
 */
export function buildExternalTaskPayload(
  data: ExternalFormData,
  context: { projectId: string; projectTypeId: string }
): Record<string, any> {
  const { end_date, task_category_type, form_config, description, ...rest } = data;
  const categoryLabel =
    EXTERNAL_CATEGORY_TYPES.find((c) => c.value === task_category_type)?.label ?? "External Task";
  const payload: Record<string, any> = {
    ...rest,
    project_id: context.projectId,
    project_type_id: context.projectTypeId,
    name: categoryLabel,
    description,
    task_category: TaskCategory.EXTERNAL,
    task_category_type,
    due_date: getUTCISODateFormat(end_date),
    is_visible_to_client: true,
    required_information: ["Complete task"],
  };
  if (form_config && Object.keys(form_config).length > 0) payload.form_config = form_config;
  return payload;
}

function extractList(raw: any): any[] {
  if (Array.isArray(raw)) return raw;
  if (raw?.data && Array.isArray(raw.data)) return raw.data;
  if (raw?.data?.data && Array.isArray(raw.data.data)) return raw.data.data;
  return [];
}

const SearchableMultiPicker = ({ label, options, selectedIds, onChange, placeholder, disabled, error }: {
  label: string; options: { id: string; label: string }[]; selectedIds: string[];
  onChange: (ids: string[]) => void; placeholder?: string; disabled?: boolean; error?: string;
}) => {
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);
  const filtered = options.filter((o) => o.label.toLowerCase().includes(search.toLowerCase()));
  const toggle = (id: string) => {
    onChange(selectedIds.includes(id) ? selectedIds.filter((v) => v !== id) : [...selectedIds, id]);
  };
  const selectedItems = selectedIds.map((id) => options.find((o) => o.id === id)).filter(Boolean) as { id: string; label: string }[];
  return (
    <div>
      <label className="text-sm font-medium">{label} <span className="text-red-500">*</span></label>
      <div className="relative mt-1" ref={ref}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input type="text" placeholder={disabled ? "Loading clients..." : (placeholder ?? "Search...")} value={search}
            onChange={(e) => setSearch(e.target.value)} onFocus={() => !disabled && setIsOpen(true)} disabled={disabled}
            className={cn("w-full h-12 pl-9 pr-3 rounded-full border border-brand-border bg-transparent text-sm placeholder:text-brand-placeholder focus:outline-none focus:ring-2 focus:ring-ring", disabled && "opacity-50 cursor-not-allowed")} />
        </div>
        {isOpen && !disabled && (
          <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-48 overflow-y-auto">
            {filtered.length === 0 && <p className="px-3 py-2 text-sm text-gray-500">No results found</p>}
            {filtered.map((opt) => {
              const selected = selectedIds.includes(opt.id);
              return (
                <div key={opt.id} className="flex items-center px-3 py-2 text-sm hover:bg-[#E0EFDE4D] cursor-pointer" onClick={() => toggle(opt.id)}>
                  <span className="flex-1">{opt.label}</span>
                  <div className={cn("flex items-center justify-center w-[18px] h-[18px] border rounded", selected ? "bg-black border-black" : "border-gray-500")}>
                    {selected && <Check className="text-white w-[14px] h-[14px]" />}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {selectedItems.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {selectedItems.map((item) => (
            <span key={item.id} className="inline-flex items-center gap-1 px-3 py-1 bg-[#F3F3F3] rounded-full text-sm">
              {item.label}
              <button type="button" onClick={() => toggle(item.id)} className="hover:text-red-500"><X className="h-3 w-3" /></button>
            </span>
          ))}
        </div>
      )}
      {error && <p className="text-sm text-red-500 mt-1">{error}</p>}
    </div>
  );
};

const ExternalTaskForm = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialProjectId = searchParams.get("projectId") ?? "";
  const initialProjectTypeId = searchParams.get("projectTypeId") ?? "";
  const from = searchParams.get("from") ?? "";

  // Redirect guard: external tasks require project context
  useEffect(() => {
    if (!initialProjectId || !initialProjectTypeId) {
      navigate("/task", { replace: true });
    }
  }, [initialProjectId, initialProjectTypeId, navigate]);


  const getReturnPath = () => {
    if (from === "admin") return "/admin?selectedTab=task";
    if (from.startsWith("project:")) return `/projects/${from.split(":")[1]}`;
    return "/task";
  };
  const cancelPath = getReturnPath();
  const backPath = getReturnPath();

  const form = useForm<ExternalFormData>({
    resolver: yupResolver(externalTaskSchema),
    defaultValues: {},
  });

  const selectedProjectId = initialProjectId;
  const clientsQuery = useAvailableAssignees(selectedProjectId, "external");
  const createTask = useCreateProjectTask(selectedProjectId);

  const clientOptions = useMemo(() => {
    const list = extractList(clientsQuery?.value);
    return list.map((c: any) => ({ id: c.id, label: c.name || c.email || "Unknown" }));
  }, [clientsQuery?.value]);

  // Rendered after every hook so hook order never changes between renders (rules of hooks).
  if (!initialProjectId || !initialProjectTypeId) return null;

  const onSubmit = async (data: ExternalFormData) => {
    const payload = buildExternalTaskPayload(data, {
      projectId: initialProjectId,
      projectTypeId: initialProjectTypeId,
    });
    try { await createTask.mutateAsync(payload as any); navigate(cancelPath); } catch (error) { console.error(error); }
  };

  return (
    <div className="p-3 sm:p-4 md:p-6 my-2">
      <div className="flex items-center gap-4 my-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(backPath)}><IoArrowBack className="w-5 h-5" /></Button>
        <Heading size="h3">Create External Task</Heading>
      </div>
      <div className="max-w-2xl mx-auto mt-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            {/* Assignee (Client selection) */}
            <SearchableMultiPicker label="Assign to Clients" options={clientOptions}
              selectedIds={form.watch("client_ids") ?? []}
              onChange={(vals) => form.setValue("client_ids", vals, { shouldValidate: true })}
              placeholder="Search clients..." disabled={!selectedProjectId || clientsQuery.isLoading}
              error={form.formState.errors.client_ids?.message} />

            {/* Task Category Type (required) */}
            <FormField control={form.control} name="task_category_type" render={({ field }) => (
              <FormItem><FormLabel isRequired>Task type</FormLabel>
                <Select onValueChange={field.onChange} value={field.value ?? ""}>
                  <FormControl className="h-12 w-full">
                    <SelectTrigger className="rounded-full border-brand-border placeholder:text-brand-placeholder border bg-transparent px-3 py-4 text-sm">
                      <SelectValue placeholder={<p className="text-brand-placeholder">Select task type</p>} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {EXTERNAL_CATEGORY_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select><FormMessage /></FormItem>
            )} />

            {/* Description (optional context shown to the client).
                Not rendered for Document Upload or Provide Information: those types have
                their own Description box inside their configuration block, which saves to
                this same `description` field, so staff see exactly one box. */}
            {!TYPES_WITH_OWN_DESCRIPTION.includes(form.watch("task_category_type") ?? "") && (
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe what the client needs to provide (e.g. upload a recent utility bill)"
                      className="min-h-[100px] rounded-2xl border-brand-border placeholder:text-brand-placeholder border bg-transparent px-3 py-3 text-sm"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl><FormMessage /></FormItem>
              )} />
            )}

            {/* Type-specific fields */}
            <TypeFieldsSection control={form.control} categoryType={form.watch("task_category_type")} />

            {/* Due Date */}
            <FormField control={form.control} name="end_date" render={({ field }) => (
              <FormItem className="flex flex-col"><FormLabel isRequired>Due date</FormLabel>
                <Popover><PopoverTrigger asChild><FormControl>
                  <Button variant="outline" className={cn("font-normal h-12 rounded-full border-brand-border border bg-transparent px-3 py-4 text-sm", !field.value && "text-muted-foreground")}>
                    {safeFormatDate(field.value) || <span className="text-brand-placeholder">Due date</span>}
                    <CalendarIcon className="ml-auto h-4 w-4" />
                  </Button></FormControl></PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={getSelectableDate} initialFocus />
                  </PopoverContent></Popover><FormMessage /></FormItem>
            )} />

            <div className="flex justify-end gap-3 mt-4 mb-8">
              <Button variant="outline" type="button" onClick={() => navigate(cancelPath)}>Cancel</Button>
              <Button type="submit" isLoading={createTask.isPending}>Create Task</Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default ExternalTaskForm;
