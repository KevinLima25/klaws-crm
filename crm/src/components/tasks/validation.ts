import { FIXED_FRANCHISE_NAME, type CancellationTaskFormData, type ReferralTaskFormData } from "./types"

export const MEMBERSHIP_ID_EXAMPLE = "SP599001123"
export const MEMBERSHIP_ID_PATTERN = /^SP599\d{6}$/

export type CancellationDraft = Omit<CancellationTaskFormData, "franchise">
export type ReferralDraft = ReferralTaskFormData

export type FormErrors<T extends Record<string, unknown>> = Partial<Record<keyof T, string>>

export function normalizeText(value: string) {
  return value.trim()
}

export function normalizeMembershipId(value: string) {
  return value.replace(/\s+/g, "").toUpperCase()
}

export function normalizeDigits(value: string) {
  return value.replace(/\D/g, "")
}

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase()
}

export function isValidMembershipId(value: string) {
  return MEMBERSHIP_ID_PATTERN.test(normalizeMembershipId(value))
}

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(value))
}

export function isPlausibleBrazilianPhone(value: string) {
  const digits = normalizeDigits(value)
  if (!digits) return true
  return digits.length === 10 || digits.length === 11
}

export function isValidCpf(value: string) {
  const cpf = normalizeDigits(value)
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false

  const calculateDigit = (base: string, factor: number) => {
    const total = base.split("").reduce((sum, digit) => {
      const next = sum + Number(digit) * factor
      factor -= 1
      return next
    }, 0)
    const rest = (total * 10) % 11
    return rest === 10 ? 0 : rest
  }

  const firstDigit = calculateDigit(cpf.slice(0, 9), 10)
  const secondDigit = calculateDigit(cpf.slice(0, 10), 11)
  return firstDigit === Number(cpf[9]) && secondDigit === Number(cpf[10])
}

export function formatCpf(value: string) {
  const cpf = normalizeDigits(value).slice(0, 11)
  return cpf
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d)/, "$1.$2.$3-$4")
}

export function formatBrazilianPhone(value: string) {
  const digits = normalizeDigits(value).slice(0, 11)
  if (digits.length <= 2) return digits
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

export function validateCancellationDraft(draft: CancellationDraft) {
  const errors: FormErrors<CancellationDraft> = {}
  const normalized: CancellationTaskFormData = {
    attendantName: normalizeText(draft.attendantName),
    memberFullName: normalizeText(draft.memberFullName),
    email: normalizeEmail(draft.email),
    membershipId: normalizeMembershipId(draft.membershipId),
    mobilePhone: normalizeDigits(draft.mobilePhone ?? "") || undefined,
    phone: normalizeDigits(draft.phone ?? "") || undefined,
    franchise: FIXED_FRANCHISE_NAME,
  }

  if (!normalized.attendantName) errors.attendantName = "Informe o atendente da franquia."
  if (!normalized.memberFullName) errors.memberFullName = "Informe o nome completo do filiado."
  if (!normalized.email) errors.email = "Informe o e-mail."
  else if (!isValidEmail(normalized.email)) errors.email = "Informe um e-mail válido."
  if (!normalized.membershipId) errors.membershipId = "Informe a matrícula do filiado."
  else if (!MEMBERSHIP_ID_PATTERN.test(normalized.membershipId)) errors.membershipId = "A matrícula deve seguir o formato SP599 + 6 dígitos."
  if (draft.mobilePhone && !isPlausibleBrazilianPhone(draft.mobilePhone)) errors.mobilePhone = "Informe um celular plausível com DDD."
  if (draft.phone && !isPlausibleBrazilianPhone(draft.phone)) errors.phone = "Informe um telefone plausível com DDD."

  return { data: normalized, errors, valid: Object.keys(errors).length === 0 }
}

export function validateReferralDraft(draft: ReferralDraft, validSellerIds: string[]) {
  const errors: FormErrors<ReferralDraft> = {}
  const normalizedCpf = normalizeDigits(draft.referrerCpf)
  const normalized: ReferralTaskFormData = {
    referrerName: normalizeText(draft.referrerName),
    referrerCpf: normalizedCpf,
    completedMembershipId: normalizeMembershipId(draft.completedMembershipId),
    pixKey: normalizeText(draft.useCpfAsPixKey ? normalizedCpf : draft.pixKey),
    useCpfAsPixKey: draft.useCpfAsPixKey,
    sellerId: draft.sellerId,
    sellerName: normalizeText(draft.sellerName),
  }

  if (!normalized.referrerName) errors.referrerName = "Informe o nome de quem indicou."
  if (!normalized.referrerCpf) errors.referrerCpf = "Informe o CPF de quem indicou."
  else if (!isValidCpf(normalized.referrerCpf)) errors.referrerCpf = "Informe um CPF válido."
  if (!normalized.completedMembershipId) errors.completedMembershipId = "Informe a matrícula finalizada."
  else if (!MEMBERSHIP_ID_PATTERN.test(normalized.completedMembershipId)) errors.completedMembershipId = "A matrícula deve seguir o formato SP599 + 6 dígitos."
  if (draft.useCpfAsPixKey && !isValidCpf(normalized.referrerCpf)) errors.useCpfAsPixKey = "Informe um CPF válido antes de usar como chave PIX."
  if (!draft.useCpfAsPixKey && !normalized.pixKey) errors.pixKey = "Informe a chave PIX ou marque a opção de usar o CPF."
  if (!normalized.sellerId || !validSellerIds.includes(normalized.sellerId) || !normalized.sellerName) errors.sellerId = "Selecione um vendedor."

  return { data: normalized, errors, valid: Object.keys(errors).length === 0 }
}
