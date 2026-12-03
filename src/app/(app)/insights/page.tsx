import { redirect } from "next/navigation";

// Insights moved into My Diary; keep old links and bookmarks working.
export default function InsightsPage() {
  redirect("/diary");
}
