import { ActionForm, SelectField, TextField } from "@/components/ui/form";
import { saveClassSession } from "@/features/admin/actions";
import type { AdminActivity, AdminStaff } from "@/features/admin/queries";
import { toDollars } from "@/lib/forms";

type Values = {
  id: string;
  activity: string;
  staff: string;
  date: string;
  time: string;
  capacity: number;
  price_cents: number;
};

export function ClassForm(props: { values: Values; activities: AdminActivity[]; staff: AdminStaff[] }) {
  const { values, activities, staff } = props;
  return (
    <ActionForm
      action={saveClassSession}
      submit={values.id ? "Save class" : "Create class"}
      version={JSON.stringify(values)}
    >
      <input type="hidden" name="id" value={values.id} />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          name="activity"
          label="Activity"
          defaultValue={values.activity}
          options={activities.map((item) => ({ value: item.id, label: item.name }))}
        />
        <SelectField
          name="staff"
          label="Instructor"
          defaultValue={values.staff}
          hint="Must teach this activity, be at work and be free."
          options={staff.map((item) => ({ value: item.id, label: item.name }))}
        />
        <TextField name="date" type="date" label="Date" defaultValue={values.date} />
        <TextField
          name="time"
          type="time"
          step={300}
          label="Start, Singapore time"
          defaultValue={values.time}
        />
        <TextField name="capacity" label="Capacity" inputMode="numeric" defaultValue={values.capacity} />
        <TextField
          name="price"
          label="Price in US dollars"
          inputMode="decimal"
          defaultValue={toDollars(values.price_cents)}
          hint={values.id ? "Existing bookings keep the price they paid." : undefined}
        />
      </div>
    </ActionForm>
  );
}
