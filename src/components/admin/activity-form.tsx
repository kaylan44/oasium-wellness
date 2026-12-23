import {
  ActionForm,
  CheckboxField,
  ChoiceGroup,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/ui/form";
import { saveActivity } from "@/features/admin/actions";
import type { AdminActivity, AdminStaff } from "@/features/admin/queries";
import type { Category } from "@/features/catalogue/queries";
import { toDollars } from "@/lib/forms";
import { imageOptions } from "./image-options";

export function ActivityForm(props: {
  activity?: AdminActivity;
  categories: Category[];
  staff: AdminStaff[];
}) {
  const { activity, categories, staff } = props;
  return (
    <ActionForm
      action={saveActivity}
      submit={activity ? "Save activity" : "Create activity"}
      version={JSON.stringify(activity)}
    >
      <input type="hidden" name="id" value={activity?.id ?? ""} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="name" label="Name" defaultValue={activity?.name} maxLength={80} />
        <SelectField
          name="category"
          label="Category"
          defaultValue={activity?.category.slug}
          options={categories.map((item) => ({ value: item.slug, label: item.name }))}
        />
        <TextField
          name="summary"
          label="Summary"
          hint="One sentence, shown in lists."
          defaultValue={activity?.summary}
          maxLength={200}
          wide
        />
        <TextAreaField
          name="description"
          label="Description"
          defaultValue={activity?.description}
          maxLength={2000}
        />
        <SelectField
          name="format"
          label="Format"
          defaultValue={activity?.format}
          options={[
            { value: "group", label: "Group class" },
            { value: "individual", label: "Individual session" },
          ]}
        />
        <TextField
          name="capacity"
          label="Capacity"
          inputMode="numeric"
          hint="Group classes only. Used for new classes."
          defaultValue={activity?.capacity ?? ""}
        />
        <TextField
          name="duration"
          label="Duration in minutes"
          inputMode="numeric"
          defaultValue={activity?.duration_minutes ?? 60}
        />
        <TextField
          name="price"
          label="Price in US dollars"
          inputMode="decimal"
          defaultValue={activity ? toDollars(activity.price_cents) : ""}
        />
        <TextField name="level" label="Level, optional" defaultValue={activity?.level ?? ""} maxLength={40} />
        <SelectField name="image" label="Image" defaultValue={activity?.image ?? ""} options={imageOptions} />
        <ChoiceGroup
          name="staff"
          label="Qualified staff"
          options={staff.map((item) => ({ value: item.id, label: item.name }))}
          selected={activity?.staff.map((item) => item.id)}
        />
        <CheckboxField
          name="active"
          label="Active: shown on the website and open to booking"
          defaultChecked={activity?.active ?? true}
        />
      </div>
    </ActionForm>
  );
}
