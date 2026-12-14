import type { FirestoreError } from "firebase/firestore";
import { produce } from "immer";
import type React from "react";
import { useState } from "react";
import { MdCheck } from "react-icons/md";
import { Link } from "react-router";
import deleteTask from "./lib/networking/deleteTask";
import { TaskStatus } from "./lib/networking/types";
import {
  type QuickTaskData,
  quickUpdateTask,
} from "./lib/networking/updateTask";
import { cnw } from "./lib/tailwindUtil";
import { USD } from "./lib/unifiedStaticData";
import { fusePartPrefix, separateByCamelCase } from "./lib/util";

const statusOptions = Object.keys(TaskStatus).map((v) =>
  separateByCamelCase(v),
);

type FormData = {
  status: number;
  prefix: number;
  pid: string;
  machine: number;
};

type ValidationErrors = Partial<Record<keyof FormData, string>>;

const initialForm: FormData = {
  status: 0,
  prefix: 0,
  pid: "",
  machine: 0,
};

export default function QuickUpdate() {
  const [form, setForm] = useState<FormData>(initialForm);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [loading, setLoading] = useState(false);
  const [willDelete, setWillDelete] = useState(false); // AND THIS VIDEO'S SPONSOR IS **DELETE ME**!!!!!!
  const [err, setErr] = useState<string | null>();

  function updateField<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm(
      produce((draft) => {
        draft[key] = value;
      }),
    );
  }

  function validate(values: FormData): ValidationErrors {
    const issues: ValidationErrors = {};

    if (values.status < 0 && !willDelete)
      // IDC about weather the status is correct if were deleting it anyways
      issues.status = "Please select a status.";

    if (values.machine < 0) issues.machine = "Please select a machine.";

    if (values.prefix < 0) issues.prefix = "Please select a subteam.";

    if (!values.pid.trim()) issues.pid = "Field cannot be empty.";
    else if (Number(values.pid) <= 0 || Number.isNaN(Number(values.pid)))
      issues.pid = "Must be a positive number.";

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

    const data: QuickTaskData = {
      status: form.status,
      pid: fusePartPrefix(form.prefix, Number(form.pid)),
    };

    setLoading(true);

    try {
      if (willDelete) {
        await deleteTask(data.pid);
      } else {
        await quickUpdateTask(data);
      }
    } catch (e: unknown) {
      if ((e as FirestoreError).code === "not-found") {
        setErr("That part number does not exist");
      } else {
        setErr((e as FirestoreError).code);
      }
      setLoading(false);
      return;
    } finally {
      setLoading(false);
    }

    setForm(initialForm);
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
        Quick Part Status Updater
      </h2>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3"
      >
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
          <label className={labelStyle} htmlFor="status">
            Status
          </label>
          <select
            id="status"
            className={cnw(inputStyle, "disabled:opacity-50")}
            value={form.status}
            onChange={(e) => updateField("status", Number(e.target.value))}
            disabled={willDelete}
          >
            {statusOptions.map((option, index) => (
              <option key={option} value={index}>
                {option}
              </option>
            ))}
          </select>
          {errorText("status")}
        </div>

        <div className="md:col-span-2 pt-2">
          <label className={cnw(labelStyle, "flex gap-2")} htmlFor="deleteMe">
            <div
              className={cnw(
                "size-6 outline outline-gray-500 rounded flex items-center justify-center",
                "bg-red-500 outline-red-500 outline-offset-2",
                willDelete,
              )}
            >
              <MdCheck className={cnw("hidden", !willDelete)} />
            </div>
            Delete Mode
          </label>
          <input
            id="deleteMe"
            type="checkbox"
            className={cnw(inputStyle, "hidden")}
            value={form.pid}
            onChange={(e) => setWillDelete(e.target.checked)}
          />
        </div>

        <div className="md:col-span-2">
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className={cnw(
                "inline-flex items-center rounded-lg bg-blue-600 hover:bg-blue-700 px-5 py-2.5 font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-60",
                "bg-red-600 hover:bg-red-700",
                willDelete,
              )}
            >
              {willDelete ? "Delete" : "Update"}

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
            <Link
              to="/fullUpdate"
              role="button"
              className="inline-flex items-center rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              More Options
            </Link>
          </div>
          {err && (
            <p className="mt-1 text-red-500 font-medium text-sm">{err}</p>
          )}
        </div>
      </form>
    </div>
  );
}
