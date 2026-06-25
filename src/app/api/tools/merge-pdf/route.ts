import { type NextRequest } from "next/server";
import { addUsageCookie, enforceLimits, fileResponse, filesFromForm, jsonError } from "@/lib/api";
import { mergePdfs } from "@/lib/pdf/operations";

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const files = filesFromForm(form);
    const cookieKey = await enforceLimits(request, files, "merge-pdf");
    const response = fileResponse(await mergePdfs(files));
    return addUsageCookie(response, request, cookieKey);
  } catch (error) {
    return jsonError(error);
  }
}