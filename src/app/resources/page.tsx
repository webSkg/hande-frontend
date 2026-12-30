import { redirect } from "next/navigation";

export default function LegacyResourcesPage() {
  redirect("/about#documents");
}
