import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import api from "../services/api";
import { getApiOrigin } from "../utils/apiOrigin";

const schema = z.object({
  fullName: z.string().min(3),
  registrationNumber: z.string().min(3),
  dob: z.string().min(1, "Choose date of birth"),
  address: z.string().min(5),
  courseName: z.string().min(3),
  courseDuration: z.string().min(2),
  marks: z.coerce.number().min(0).max(10000),
  guardianName: z.string().optional(),
  honorific: z.string().optional(),
  grade: z.string().optional(),
  studyCentreName: z.string().optional(),
  centreCode: z.string().optional(),
  placeOfIssue: z.string().optional(),
  certificateSerial: z.string().optional(),
  admissionDate: z.string().min(1, "Choose admission date"),
  completionDate: z.string().min(1, "Choose completion date"),
  photoUrl: z.string().optional()
});

const emptyDefaults = {
  fullName: "",
  registrationNumber: "",
  dob: "",
  address: "",
  courseName: "",
  courseDuration: "",
  marks: 0,
  guardianName: "",
  honorific: "",
  grade: "",
  studyCentreName: "",
  centreCode: "",
  placeOfIssue: "",
  certificateSerial: "",
  admissionDate: "",
  completionDate: "",
  photoUrl: ""
};

function toInputDate(val) {
  if (!val) return "";
  const d = typeof val === "string" ? new Date(val) : val;
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export default function StudentForm({ onSaved, editingStudent, onCancelEdit }) {
  const [photoFile, setPhotoFile] = useState(null);
  const [photoObjectUrl, setPhotoObjectUrl] = useState("");
  const [generatingReg, setGeneratingReg] = useState(false);

  const isEdit = Boolean(editingStudent?._id);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: emptyDefaults
  });

  const watchedPhotoUrl = watch("photoUrl");

  useEffect(() => {
    if (!photoFile) {
      setPhotoObjectUrl("");
      return undefined;
    }
    const url = URL.createObjectURL(photoFile);
    setPhotoObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photoFile]);

  const avatarPreviewUrl = photoObjectUrl || (watchedPhotoUrl ? `${getApiOrigin()}${watchedPhotoUrl}` : "");

  useEffect(() => {
    setPhotoFile(null);
    if (editingStudent) {
      reset({
        fullName: editingStudent.fullName ?? "",
        registrationNumber: editingStudent.registrationNumber ?? "",
        dob: toInputDate(editingStudent.dob),
        address: editingStudent.address ?? "",
        courseName: editingStudent.courseName ?? "",
        courseDuration: editingStudent.courseDuration ?? "",
        marks: editingStudent.marks ?? 0,
        guardianName: editingStudent.guardianName ?? "",
        honorific: editingStudent.honorific ?? "",
        grade: editingStudent.grade ?? "",
        studyCentreName: editingStudent.studyCentreName ?? "",
        centreCode: editingStudent.centreCode ?? "",
        placeOfIssue: editingStudent.placeOfIssue ?? "",
        certificateSerial: editingStudent.certificateSerial ?? "",
        admissionDate: toInputDate(editingStudent.admissionDate),
        completionDate: toInputDate(editingStudent.completionDate),
        photoUrl: editingStudent.photoUrl ?? ""
      });
    } else {
      reset(emptyDefaults);
    }
  }, [editingStudent?._id, reset, editingStudent]);

  const generateRegistration = async () => {
    try {
      setGeneratingReg(true);
      const { data } = await api.get("/students/suggest-registration");
      setValue("registrationNumber", data.data.registrationNumber, { shouldValidate: true, shouldDirty: true });
      toast.success("Generated 7-digit registration number");
    } catch (e) {
      toast.error(String(e));
    } finally {
      setGeneratingReg(false);
    }
  };

  const onSubmit = async (values) => {
    try {
      const formData = new FormData();
      formData.append("fullName", values.fullName);
      formData.append("registrationNumber", values.registrationNumber);
      formData.append("dob", values.dob);
      formData.append("address", values.address);
      formData.append("courseName", values.courseName);
      formData.append("courseDuration", values.courseDuration);
      formData.append("marks", String(values.marks));
      formData.append("guardianName", values.guardianName?.trim() ?? "");
      formData.append("honorific", values.honorific?.trim() ?? "");
      formData.append("grade", values.grade?.trim() ?? "");
      formData.append("studyCentreName", values.studyCentreName?.trim() ?? "");
      formData.append("centreCode", values.centreCode?.trim() ?? "");
      formData.append("placeOfIssue", values.placeOfIssue?.trim() ?? "");
      formData.append("certificateSerial", values.certificateSerial?.trim() ?? "");
      formData.append("admissionDate", values.admissionDate);
      formData.append("completionDate", values.completionDate);
      if (values.photoUrl) formData.append("photoUrl", values.photoUrl);
      if (photoFile) formData.append("photo", photoFile);

      if (isEdit) {
        await api.put(`/students/${editingStudent._id}`, formData);
        toast.success("Student updated");
      } else {
        await api.post("/students", formData);
        toast.success("Student added");
      }
      reset(emptyDefaults);
      setPhotoFile(null);
      onCancelEdit?.();
      onSaved?.();
    } catch (error) {
      toast.error(String(error));
    }
  };

  const fieldClass =
    "w-full p-2.5 rounded-lg bg-slate-900 border border-white/10 text-white placeholder:text-slate-500";

  const openDatePicker = (e) => {
    const el = e.currentTarget;
    if (typeof el.showPicker === "function") el.showPicker();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="glass p-6 rounded-xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-white">{isEdit ? "Edit student" : "Add new student"}</h3>
        {isEdit && (
          <button
            type="button"
            onClick={() => {
              onCancelEdit?.();
              reset(emptyDefaults);
              setPhotoFile(null);
            }}
            className="text-sm px-3 py-1 rounded-lg border border-white/20 hover:bg-white/10"
          >
            Cancel editing
          </button>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="fullName" className="text-sm font-medium text-slate-200">
            Full name
          </label>
          <input id="fullName" {...register("fullName")} placeholder="As on official documents" className={fieldClass} />
          {errors.fullName && <p className="text-xs text-red-400">{errors.fullName.message}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="registrationNumber" className="text-sm font-medium text-slate-200">
            Registration number
          </label>
          <div className="flex gap-2">
            <input
              id="registrationNumber"
              {...register("registrationNumber")}
              placeholder="Type manually or generate"
              className={`${fieldClass} flex-1`}
              inputMode="text"
              autoComplete="off"
            />
            <button
              type="button"
              onClick={generateRegistration}
              disabled={generatingReg}
              title="Generate a unique random 7-digit number"
              className="shrink-0 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-sm font-medium"
            >
              {generatingReg ? "…" : "Auto"}
            </button>
          </div>
          <p className="text-xs text-slate-400">Auto generates a unique 7-digit ID. You can still type your own.</p>
          {errors.registrationNumber && <p className="text-xs text-red-400">{errors.registrationNumber.message}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="dob" className="text-sm font-medium text-slate-200">
            Date of birth (DOB)
          </label>
          <input
            id="dob"
            type="date"
            {...register("dob")}
            className={`${fieldClass} cursor-pointer`}
            onFocus={openDatePicker}
            onClick={openDatePicker}
          />
          {errors.dob && <p className="text-xs text-red-400">{errors.dob.message}</p>}
        </div>

        <div className="flex flex-col gap-1 md:col-span-2">
          <label htmlFor="address" className="text-sm font-medium text-slate-200">
            Address
          </label>
          <input id="address" {...register("address")} placeholder="Full mailing address" className={fieldClass} />
          {errors.address && <p className="text-xs text-red-400">{errors.address.message}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="courseName" className="text-sm font-medium text-slate-200">
            Course name
          </label>
          <input id="courseName" {...register("courseName")} className={fieldClass} />
          {errors.courseName && <p className="text-xs text-red-400">{errors.courseName.message}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="courseDuration" className="text-sm font-medium text-slate-200">
            Course duration
          </label>
          <input id="courseDuration" {...register("courseDuration")} placeholder="e.g. 12 Months" className={fieldClass} />
          {errors.courseDuration && <p className="text-xs text-red-400">{errors.courseDuration.message}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="marks" className="text-sm font-medium text-slate-200">
            Marks secured (total / out of your scheme)
          </label>
          <input id="marks" type="number" min={0} max={10000} {...register("marks")} className={fieldClass} />
          {errors.marks && <p className="text-xs text-red-400">{errors.marks.message}</p>}
        </div>

        <div className="md:col-span-2 border-t border-white/10 pt-4 mt-2">
          <h4 className="text-sm font-semibold text-slate-100 mb-3">Certificate details</h4>
          <p className="text-xs text-slate-400 mb-4">
            These fields appear on the official PDF certificate. Leave honorific blank to print “Mr./Ms./Mrs.” on the
            certificate.
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="honorific" className="text-sm font-medium text-slate-200">
            Salutation (optional)
          </label>
          <select id="honorific" {...register("honorific")} className={fieldClass}>
            <option value="">Default (Mr./Ms./Mrs.)</option>
            <option value="Mr.">Mr.</option>
            <option value="Ms.">Ms.</option>
            <option value="Mrs.">Mrs.</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="guardianName" className="text-sm font-medium text-slate-200">
            Father&apos;s / guardian&apos;s name
          </label>
          <input
            id="guardianName"
            {...register("guardianName")}
            placeholder="As on certificate (S/o, D/o, W/o)"
            className={fieldClass}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="grade" className="text-sm font-medium text-slate-200">
            Grade
          </label>
          <input id="grade" {...register("grade")} placeholder="e.g. A" className={fieldClass} />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="certificateSerial" className="text-sm font-medium text-slate-200">
            Certificate serial (printed Cert. No.)
          </label>
          <input
            id="certificateSerial"
            {...register("certificateSerial")}
            placeholder="Optional; defaults to registration number"
            className={fieldClass}
          />
        </div>

        <div className="flex flex-col gap-1 md:col-span-2">
          <label htmlFor="studyCentreName" className="text-sm font-medium text-slate-200">
            Study centre name
          </label>
          <input id="studyCentreName" {...register("studyCentreName")} className={fieldClass} />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="centreCode" className="text-sm font-medium text-slate-200">
            Centre code
          </label>
          <input id="centreCode" {...register("centreCode")} placeholder="e.g. ARC/DL/001" className={fieldClass} />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="placeOfIssue" className="text-sm font-medium text-slate-200">
            Place of issue
          </label>
          <input id="placeOfIssue" {...register("placeOfIssue")} placeholder="e.g. New Delhi" className={fieldClass} />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="admissionDate" className="text-sm font-medium text-slate-200">
            Admission date
          </label>
          <input
            id="admissionDate"
            type="date"
            {...register("admissionDate")}
            className={`${fieldClass} cursor-pointer`}
            onFocus={openDatePicker}
            onClick={openDatePicker}
          />
          <p className="text-xs text-slate-400">When the student enrolled in this course.</p>
          {errors.admissionDate && <p className="text-xs text-red-400">{errors.admissionDate.message}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="completionDate" className="text-sm font-medium text-slate-200">
            Course completion date
          </label>
          <input
            id="completionDate"
            type="date"
            {...register("completionDate")}
            className={`${fieldClass} cursor-pointer`}
            onFocus={openDatePicker}
            onClick={openDatePicker}
          />
          <p className="text-xs text-slate-400">When the student finished the programme (shown on certificate).</p>
          {errors.completionDate && <p className="text-xs text-red-400">{errors.completionDate.message}</p>}
        </div>

        <div className="flex flex-col gap-2 md:col-span-2">
          <label htmlFor="photoFile" className="text-sm font-medium text-slate-200">
            Student photograph
          </label>
          <p className="text-xs text-slate-400">
            Passport-style photo for records and placement on the official certificate PDF (JPG / PNG).
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <input
              id="photoFile"
              type="file"
              accept="image/*"
              onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
              className={`${fieldClass} file:mr-3 file:rounded-md file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-sm file:text-white`}
            />
            {avatarPreviewUrl ? (
              <img src={avatarPreviewUrl} alt="" className="h-16 w-16 rounded-lg object-cover border border-white/20" />
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button
          disabled={isSubmitting}
          className="bg-indigo-500 hover:bg-indigo-400 px-6 py-2.5 rounded-lg font-medium disabled:opacity-60"
        >
          {isEdit ? "Update student" : "Save student"}
        </button>
      </div>

      {Object.keys(errors).length > 0 && isSubmitting === false ? (
        <p className="text-sm text-red-400">Fix the highlighted fields above.</p>
      ) : null}
    </form>
  );
}
