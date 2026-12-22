"use server";

import { revalidatePath } from "next/cache";
import { backendAdmin } from "@/lib/server/backend";

export async function mudarEstadoLead(id: string, estado: string) {
  await backendAdmin(`/marketing/leads/${encodeURIComponent(id)}/estado`, {
    method: "PATCH",
    body: JSON.stringify({ estado }),
    headers: { "Content-Type": "application/json" },
  });

  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${id}`);
}