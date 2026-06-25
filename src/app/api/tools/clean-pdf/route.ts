import { type NextRequest } from "next/server";
import { addUsageCookie, enforceLimits, fileResponse, filesFromForm, jsonError } from "@/lib/api";
import { cleanPdf } from "@/lib/pdf/operations";

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const files = filesFromForm(form);
    const cookieKey = await enforceLimits(request, files, "clean-pdf");
    if (!files[0]) throw new Error("Ajoutez un PDF.");
    const response = fileResponse(await cleanPdf(files[0], String(form.get("removePages") || ""), String(form.get("extractPages") || ""), String(form.get("rotation") || "0")));
    return addUsageCookie(response, request, cookieKey);
  } catch (error) {
    return jsonError(error);
  }
}