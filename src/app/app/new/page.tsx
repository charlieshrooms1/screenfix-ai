import { DiagnoseForm } from "@/components/DiagnoseForm";
import { getSession } from "@/lib/auth";
import { getUserById } from "@/lib/db";
import { remainingCredits } from "@/lib/entitlements";
import { hasStripe, hasVision } from "@/lib/config";

export const metadata = { title: "New diagnosis" };

export default async function NewCasePage() {
  const session = await getSession();
  const user = session ? await getUserById(session.id) : null;
  const remaining = remainingCredits(user || { credits: 0, demoCredits: 0 });
  return (
    <div className="mx-auto max-w-2xl">
      <p className="chip chip-copper">Capture</p>
      <h1 className="mt-3 text-4xl">What broke?</h1>
      <p className="mt-2 text-ink-soft">
        PNG, JPG, WEBP, or a short MP4/WEBM. Optional question if the screen is ambiguous.
      </p>
      <DiagnoseForm
        remaining={remaining}
        hasStripe={hasStripe()}
        hasVision={hasVision()}
      />
    </div>
  );
}
