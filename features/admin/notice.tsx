/** Shows the ?done= or ?error= message an admin action redirected back with. */
export function AdminNotice({ done, error }: { done?: string; error?: string }) {
  if (error) return <p role="alert" className="mb-6 rounded-lg border border-orange/60 bg-orange/10 p-3 text-sm">{error.slice(0, 200)}</p>;
  if (done) return <p role="status" className="mb-6 rounded-lg border border-emerald/60 bg-emerald/10 p-3 text-sm">{done.slice(0, 200)}</p>;
  return null;
}
