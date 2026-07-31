"use client";

import { cn } from "@/lib/utils";
import { Upload, Clock, Loader2, CheckCircle, AlertTriangle, FileText, Image, XCircle } from "lucide-react";

export type ReceiptStatus = 
  | "received" 
  | "processing" 
  | "success" 
  | "manual_review" 
  | "error";

export interface ReceiptFile {
  fileName: string;
  fileType?: string;
  fileSize?: number;
  amount?: string;
  date?: string;
  receiver?: string;
  usuario?: string;
  cargo?: string;
  valid?: boolean;
  text?: string;
}

export interface ReceiptCardProps {
  status: ReceiptStatus;
  text?: string;
  files: ReceiptFile[];
  timestamp?: string;
}

function getFileIcon(fileName: string) {
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (["jpg", "jpeg", "png"].includes(ext || "")) return <Image className="h-4 w-4" />;
  return <FileText className="h-4 w-4" />;
}

function formatFileSize(bytes?: number): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getStatusConfig(status: ReceiptStatus) {
  switch (status) {
    case "received":
      return {
        bg: "bg-yellow-50",
        border: "border-yellow-200",
        icon: Upload,
        iconColor: "text-yellow-500",
        title: "COMPROVANTE RECEBIDO. INICIANDO ANÁLISE...",
        subtitle: "O arquivo foi recebido e está na fila de processamento.",
      };
    case "processing":
      return {
        bg: "bg-blue-50",
        border: "border-blue-200",
        icon: Loader2,
        iconColor: "text-blue-500",
        title: "ANALISANDO COMPROVANTE...",
        subtitle: "Extraindo dados via OCR. Aguarde um momento.",
      };
    case "success":
      return {
        bg: "bg-green-50",
        border: "border-green-200",
        icon: CheckCircle,
        iconColor: "text-green-500",
        title: "COMPROVANTE PROCESSADO COM SUCESSO",
        subtitle: "Os dados foram extraídos e validados.",
      };
    case "manual_review":
      return {
        bg: "bg-sky-50",
        border: "border-sky-200",
        icon: AlertTriangle,
        iconColor: "text-sky-500",
        title: "CONFERÊNCIA MANUAL NECESSÁRIA",
        subtitle: "Algumas informações precisam ser conferidas manualmente.",
      };
    case "error":
      return {
        bg: "bg-red-50",
        border: "border-red-200",
        icon: XCircle,
        iconColor: "text-red-500",
        title: "FALHA NO PROCESSAMENTO",
        subtitle: "Não foi possível processar o comprovante. Tente novamente.",
      };
    default:
      return {
        bg: "bg-slate-50",
        border: "border-slate-200",
        icon: Clock,
        iconColor: "text-slate-500",
        title: "STATUS DESCONHECIDO",
        subtitle: "",
      };
  }
}

export function ReceiptCard({ status, text, files, timestamp }: ReceiptCardProps) {
  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <div className={cn(
      "rounded-xl p-4 shadow-sm transition-all duration-200",
      config.bg,
      config.border,
      "border",
      "max-w-[480px] w-full"
    )}>
      <div className="flex items-start gap-3">
        <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg shrink-0", config.iconColor)}>
          <Icon className="h-4 w-4" />
        </div>
        
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-slate-800 tracking-wide">
            {config.title}
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            {config.subtitle}
          </p>

          {files.length > 0 && (
            <div className="mt-3 space-y-2">
              {files.map((file, index) => (
                <div 
                  key={`${file.fileName}-${index}`}
                  className="flex items-start gap-2.5 p-2.5 bg-white/70 rounded-lg border border-slate-100"
                >
                  <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg shrink-0", 
                    file.fileType?.startsWith("image/") ? "bg-emerald-50 text-emerald-500" : "bg-sky-50 text-sky-500"
                  )}>
                    {getFileIcon(file.fileName)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">
                      {file.fileName}
                    </p>
                    <div className="flex flex-wrap gap-3 mt-1 text-[11px] text-slate-500">
                      {file.fileSize && <span>({formatFileSize(file.fileSize)})</span>}
                      {file.amount && <span className="font-semibold text-emerald-600">{file.amount}</span>}
                      {file.date && <span>{file.date}</span>}
                      {file.receiver && <span className="truncate max-w-[180px]">{file.receiver}</span>}
                      {file.usuario && <span className="font-medium text-sky-700">Atendente: {file.usuario}</span>}
                      {file.cargo && <span className="text-slate-500">Cargo: {file.cargo}</span>}
                      {file.valid !== undefined && (
                        <span className={cn(
                          "px-1.5 py-0.5 rounded text-[10px] font-medium",
                          file.valid 
                            ? "bg-green-100 text-green-700" 
                            : "bg-yellow-100 text-yellow-700"
                        )}>
                          {file.valid ? "Válido" : "Conferir"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {text && status === "error" && (
            <p className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded">
              {text}
            </p>
          )}

          {timestamp && (
            <p className="mt-2 text-[10px] text-slate-400">
              {new Date(timestamp).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}