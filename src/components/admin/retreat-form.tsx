import {
  ActionForm,
  CheckboxField,
  ChoiceGroup,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/ui/form";
import { saveRetreat } from "@/features/admin/actions";
import type { AdminActivity, AdminRetreat, AdminStaff } from "@/features/admin/queries";
import { toDollars } from "@/lib/forms";
import { imageOptions } from "./image-options";
import { ProgramEditor } from "./program-editor";

export function RetreatForm(props: {
  retreat?: AdminRetreat;
  activities: AdminActivity[];
  staff: AdminStaff[];
}) {
  const { retreat, activities, staff } = props;
  return (
    <ActionForm
      action={saveRetreat}
      submit={retreat ? "Save retreat" : "Create retreat"}
      version={JSON.stringify({ ...retreat, sessions: undefined })}
    >
      <input type="hidden" name="id" value={retreat?.id ?? ""} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="name" label="Name" defaultValue={retreat?.name} maxLength={80} />
        <SelectField name="image" label="Image" defaultValue={retreat?.image ?? ""} options={imageOptions} />
        <TextField name="summary" label="Summary" defaultValue={retreat?.summary} maxLength={200} wide />
        <TextAreaField
          name="description"
          label="Description"
          defaultValue={retreat?.description}
          maxLength={2000}
        />
        <TextField
          name="price"
          label="Indicative price per person, in US dollars"
          inputMode="decimal"
          defaultValue={retreat ? toDollars(retreat.price_cents) : ""}
        />
        <TextField
          name="group_size"
          label="Largest group"
          inputMode="numeric"
          defaultValue={retreat?.group_size ?? 10}
        />
        <ProgramEditor days={retreat?.program ?? []} />
        <ChoiceGroup
          name="activities"
          label="Included activities"
          options={activities.map((item) => ({ value: item.id, label: item.name }))}
          selected={retreat?.activities.map((item) => item.id)}
        />
        <ChoiceGroup
          name="staff"
          label="Team"
          hint="They are unavailable for anything else on the retreat dates."
          options={staff.map((item) => ({ value: item.id, label: item.name }))}
          selected={retreat?.staff.map((item) => item.id)}
        />
        <CheckboxField
          name="active"
          label="Active: shown on the website"
          defaultChecked={retreat?.active ?? true}
        />
      </div>
    </ActionForm>
  );
}
