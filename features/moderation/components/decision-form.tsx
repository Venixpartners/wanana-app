import { moderateAction } from "@/features/admin/actions";
import { SubmitButton } from "@/features/community/components/submit-button";

/** One form per reported item: what happens to the content, and optionally to its author. */
export function DecisionForm({ targetType, targetId, removed, isSubject, back }: { targetType: string; targetId: string; removed: boolean; isSubject: boolean; back: string }) {
  const id = `${targetType}-${targetId}`;
  return (
    <form action={moderateAction} className="grid gap-3 rounded-xl border border-line bg-midnight/40 p-4">
      <input type="hidden" name="target_type" value={targetType} />
      <input type="hidden" name="target_id" value={targetId} />
      <input type="hidden" name="back" value={back} />
      <fieldset className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <legend className="label mb-2">{isSubject ? "The flagged scores" : "The content"}</legend>
        <label className="flex items-center gap-2">
          <input type="radio" name="decision" value="dismiss" defaultChecked className="accent-emerald" />
          {isSubject ? "Looks genuine, keep them" : "Keep it, nothing wrong"}
        </label>
        {isSubject ? (
          <label className="flex items-center gap-2">
            <input type="radio" name="decision" value="remove" className="accent-emerald" />
            Remove the flagged scores
          </label>
        ) : removed ? (
          <label className="flex items-center gap-2">
            <input type="radio" name="decision" value="restore" className="accent-emerald" />
            Restore it
          </label>
        ) : (
          <label className="flex items-center gap-2">
            <input type="radio" name="decision" value="remove" className="accent-emerald" />
            Remove it
          </label>
        )}
      </fieldset>
      {!isSubject && (
        <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
          <div>
            <label htmlFor={`ua-${id}`} className="label">
              The author
            </label>
            <select id={`ua-${id}`} name="user_action" defaultValue="none" className="field appearance-none">
              <option value="none">No action</option>
              <option value="warn">Send a warning</option>
              <option value="suspend">Suspend</option>
              <option value="ban">Ban</option>
            </select>
          </div>
          <div>
            <label htmlFor={`d-${id}`} className="label">
              Days
            </label>
            <input id={`d-${id}`} name="days" type="number" min={1} max={365} placeholder="7" className="field" />
          </div>
        </div>
      )}
      <div>
        <label htmlFor={`n-${id}`} className="label">
          Note (the author sees this with a warning or removal)
        </label>
        <input id={`n-${id}`} name="note" maxLength={500} className="field" placeholder="For example: ethnic abuse is not allowed" />
      </div>
      <SubmitButton className="btn justify-self-start" pendingLabel="Saving…">
        Save decision
      </SubmitButton>
    </form>
  );
}
