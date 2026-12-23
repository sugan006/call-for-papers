import { AdminEventForm } from "@/components/admin/AdminEventForm";
import { getEventTypes, getFields } from "@/lib/api";
import { saveEventAction } from "../../../actions";

export const metadata = { title: "New event" };

export default async function NewEventPage() {
  const [fields, types] = await Promise.all([getFields(), getEventTypes()]);
  return (
    <>
      <h1 className="text-2xl font-bold">New event</h1>
      <p className="mt-1 text-sm text-slate-600">Write the description in your own words and link the official page.</p>
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        <AdminEventForm action={saveEventAction.bind(null, null)} fields={fields} types={types} status="Draft" submitLabel="Create event" />
      </div>
    </>
  );
}
