import { apiError } from "@/modules/communication/api/http";

export async function POST() {
  return apiError(
    "NOT_IMPLEMENTED",
    "Integre este endpoint ao container de dependências e autenticação oficial do projeto.",
    501,
  );
}
