import { type NextRequest, NextResponse } from "next/server";
import { enforceLimits, filesFromForm, jsonError } from "@/lib/api";
import { detectTables } from "@/lib/pdf/operations";

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const files = filesFromForm(form);
    await enforceLimits(request, files, "pdf-to-excel");
    if (!files[0]) throw new Error("Ajoutez un PDF.");
    return NextResponse.json({ tables: await detectTables(files[0]) });
  } catch (error) {
    return jsonError(error);
  }
}