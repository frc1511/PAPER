import { type FirestoreError, Timestamp } from "firebase/firestore";
import { produce } from "immer";
import type React from "react";
import { useState } from "react";
import type { TaskData } from "./lib/networking/sendTask";
import sendTask from "./lib/networking/sendTask";
import { TaskPriority, TaskStatus } from "./lib/networking/types";
import { fullUpdateTask } from "./lib/networking/updateTask";
import { USD } from "./lib/unifiedStaticData";
import { fusePartPrefix, separateByCamelCase } from "./lib/util";

const statusOptions = Object.keys(TaskStatus).map((v) =>
  separateByCamelCase(v),
);
const priorityOptions = Object.keys(TaskPriority).map((v) =>
  separateByCamelCase(v),
);

type FormData = {
  status: number;
  name: string;
  subteam: number;
  priority: number;
  prefix: number;
  pid: string;
  qty: string;
  due: string;
  machine: number;
};

type ValidationErrors = Partial<Record<keyof FormData, string>>;

const initialForm: FormData = {
  status: 0,
  name: "",
  subteam: -1,
  priority: 0,
  prefix: 0,
  pid: "",
  qty: "",
  due: "",
  machine: 0,
};

export default function TaskAdder() {
  const [form, setForm] = useState<FormData>(initialForm);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>();
  const [eligibleForAdd, setEligibleForAdd] = useState<boolean>(false);

  function updateField<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm(
      produce((draft) => {
        draft[key] = value;
      }),
    );
    if (key === "pid" || key === "prefix") {
      setEligibleForAdd(false);
    }
  }

  function validate(values: FormData): ValidationErrors {
    const issues: ValidationErrors = {};

    if (values.status < 0) issues.status = "Please select a status.";

    if (values.machine < 0) issues.machine = "Please select a machine.";

    if (!values.name.trim()) issues.name = "Field cannot be empty.";

    if (values.subteam < 0) issues.subteam = "Please select a subteam.";

    if (values.priority < 0) issues.priority = "Please select a priority.";

    if (values.prefix < 0) issues.prefix = "Please select a prefix.";

    if (!values.pid.trim()) issues.pid = "Field cannot be empty.";
    else if (Number(values.pid) <= 0 || Number.isNaN(Number(values.pid)))
      issues.pid = "Must be a positive number.";

    if (!values.qty.trim()) issues.qty = "Field cannot be empty.";
    else if (Number(values.qty) <= 0 || Number.isNaN(Number(values.qty)))
      issues.qty = "Must be greater than zero.";

    if (!values.due) issues.due = "Please choose a due date.";

    return issues;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setErr(null);
    const validation = validate(form);
    setErrors(validation);

    if (Object.keys(validation).length > 0) {
      return;
    }

    const data: Omit<TaskData, "lastUpdated"> = {
      status: form.status,
      name: form.name.trim(),
      subteam: form.subteam,
      priority: form.priority,
      pid: fusePartPrefix(form.prefix, Number(form.pid)),
      quantity: Number(form.qty),
      due: Timestamp.fromDate(new Date(form.due)),
      owner: -1,
      machine: form.machine,
    };

    setLoading(true);

    try {
      if (eligibleForAdd) {
        await sendTask(data);
        setForm(initialForm);
      } else {
        await fullUpdateTask(data);
        setForm(initialForm);
      }
    } catch (e: unknown) {
      if ((e as FirestoreError).code === "not-found") {
        setErr("That part number does not exist");
        setEligibleForAdd(true);
      } else {
        setErr((e as FirestoreError).code);
      }
      setLoading(false);
      return;
    } finally {
      setLoading(false);
    }
  }

  const inputStyle =
    "bg-gray-900 px-3 py-2 border rounded border-gray-800 placeholder-gray-500 outline-none focus:border-blue-500 w-full";
  const labelStyle = "mb-1 block font-medium";

  const errorText = (field: keyof FormData) =>
    errors[field] && (
      <p className="mt-1 text-red-500 font-medium text-sm">{errors[field]}</p>
    );

  return (
    <div className="flex-1 p-5">
      <h2 className="mb-6 text-3xl font-bold tracking-wide">
        Update Task (Extended)
      </h2>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3"
      >
        <div>
          <label className={labelStyle} htmlFor="name">
            Name
          </label>
          <input
            id="name"
            className={inputStyle}
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
          />
          {errorText("name")}
        </div>

        <div>
          <label className={labelStyle} htmlFor="pid">
            Part
          </label>
          <div className="flex gap-3">
            <select
              className={`${inputStyle} w-min!`}
              value={form.prefix}
              onChange={(e) => updateField("prefix", Number(e.target.value))}
            >
              {Object.entries(USD.subteamPrefixes).map((option) => (
                <option key={option[0]} value={option[0]}>
                  {option[1]}
                </option>
              ))}
            </select>
            <input
              id="pid"
              type="number"
              className={inputStyle}
              value={form.pid}
              onChange={(e) => updateField("pid", e.target.value)}
            />
          </div>
          {errorText("prefix")}
          {errorText("pid")}
        </div>

        <div>
          <label className={labelStyle} htmlFor="qty">
            Qty
          </label>
          <input
            id="qty"
            type="number"
            className={inputStyle}
            value={form.qty}
            onChange={(e) => updateField("qty", e.target.value)}
          />
          {errorText("qty")}
        </div>

        <div>
          <label className={labelStyle} htmlFor="manufacturer">
            Manufacturer
          </label>
          <select
            id="manufacturer"
            className={inputStyle}
            value={form.machine}
            onChange={(e) => updateField("machine", Number(e.target.value))}
          >
            <option value={""}>Select...</option>

            {Object.entries(USD.machineMapping).map((option) => (
              <option key={option[0]} value={option[0]}>
                {option[1]}
              </option>
            ))}
          </select>
          {errorText("machine")}
        </div>

        <div>
          <label className={labelStyle} htmlFor="subteam">
            Subteam
          </label>
          <select
            id="subteam"
            className={inputStyle}
            value={form.subteam}
            onChange={(e) => updateField("subteam", Number(e.target.value))}
          >
            <option value={-1}>Select...</option>

            {Object.entries(USD.subteamMapping).map((option) => (
              <option key={option[0]} value={option[0]}>
                {option[1]}
              </option>
            ))}
          </select>
          {errorText("subteam")}
        </div>

        <div>
          <label className={labelStyle} htmlFor="status">
            Status
          </label>
          <select
            id="status"
            className={inputStyle}
            value={form.status}
            onChange={(e) => updateField("status", Number(e.target.value))}
          >
            {statusOptions.map((option, index) => (
              <option key={option} value={index}>
                {option}
              </option>
            ))}
          </select>
          {errorText("status")}
        </div>

        <div>
          <label className={labelStyle} htmlFor="priority">
            Priority
          </label>
          <select
            id="priority"
            className={inputStyle}
            value={form.priority}
            onChange={(e) => updateField("priority", Number(e.target.value))}
          >
            {priorityOptions.map((option, index) => (
              <option key={option} value={index}>
                {option}
              </option>
            ))}
          </select>
          {errorText("priority")}
        </div>

        <div>
          <label className={labelStyle} htmlFor="due">
            Due
          </label>
          <input
            id="due"
            type="datetime-local"
            className={inputStyle}
            value={form.due}
            onChange={(e) => updateField("due", e.target.value)}
          />
          {errorText("due")}
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {eligibleForAdd ? "Add Instead" : "Update"}

            {loading && (
              <svg
                className="ml-3 h-5 w-5 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
              >
                <title>Loading...</title>
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  className="opacity-20"
                />
                <path
                  fill="currentColor"
                  d="M22 12a10 10 0 00-10-10v4a6 6 0 016 6h4z"
                />
              </svg>
            )}
          </button>
          {err && (
            <p className="mt-1 text-red-500 font-medium text-sm">{err}</p>
          )}
        </div>
      </form>
    </div>
  );
}
