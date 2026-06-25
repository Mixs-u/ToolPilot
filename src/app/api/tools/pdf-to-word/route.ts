import { type NextRequest } from "next/server";
import { addUsageCookie, enforceLimits, fileResponse, filesFromForm, jsonError } from "@/lib/api";
import { pdfToWord } from "@/lib/pdf/operations";

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const files = filesFromForm(form);
    const cookieKey = await enforceLimits(request, files, "pdf-to-word");
    if (!files[0]) throw new Error("Ajoutez un PDF.");
    const response = fileResponse(await pdfToWord(files[0]));
    return addUsageCookie(response, request, cookieKey);
  } catch (error) {
    return jsonError(error);
  }
}