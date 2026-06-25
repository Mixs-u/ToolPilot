import { type NextRequest } from "next/server";
import { fileResponse, jsonError } from "@/lib/api";
import { tablesToExcel } from "@/lib/pdf/operations";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    return fileResponse(await tablesToExcel(body.tables || [], body.filename || "document.pdf"));
  } catch (error) {
    return jsonError(error);
  }
}