import { ActionForm, CheckboxField, ChoiceGroup, TextAreaField, TextField } from "@/components/ui/form";
import { saveStaff } from "@/features/admin/actions";
import type { AdminActivity, AdminStaff } from "@/features/admin/queries";
import { WeekHours } from "./week-hours";

export function StaffForm({ person, activities }: { person?: AdminStaff; activities: AdminActivity[] }) {
  return (
    <ActionForm
      action={saveStaff}
      submit={person ? "Save profile" : "Create profile"}
      version={JSON.stringify({ ...person, time_off: undefined })}
    >
      <input type="hidden" name="id" value={person?.id ?? ""} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="name" label="Name" defaultValue={person?.name} maxLength={80} />
        <TextField name="role" label="Role" defaultValue={person?.role} maxLength={80} />
        <TextAreaField name="bio" label="Biography" defaultValue={person?.bio} maxLength={2000} />
        <TextField
          name="specialties"
          label="Specialties"
          hint="Separate them with commas."
          defaultValue={person?.specialties.join(", ")}
        />
        <TextField
          name="languages"
          label="Languages"
          hint="Separate them with commas."
          defaultValue={person?.languages.join(", ")}
        />
        <TextField
          name="certifications"
          label="Certifications"
          hint="Separate them with commas."
          defaultValue={person?.certifications.join(", ")}
          wide
        />
        <ChoiceGroup
          name="activities"
          label="Qualified for"
          options={activities.map((item) => ({ value: item.id, label: item.name }))}
          selected={person?.activities.map((item) => item.id)}
        />
        <WeekHours
          legend="Working hours, every week"
          off="Not working"
          days={(person?.hours ?? []).map((rule) => ({
            weekday: rule.weekday,
            start: rule.start_time,
            end: rule.end_time,
          }))}
        />
        <CheckboxField
          name="active"
          label="Active: shown on the website and open to booking"
          defaultChecked={person?.active ?? true}
        />
      </div>
    </ActionForm>
  );
}
