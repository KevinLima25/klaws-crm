import { describe, expect, it } from "vitest"
import { mockTaskSellers } from "../../src/components/tasks/mock-data"
import { FIXED_FRANCHISE_NAME } from "../../src/components/tasks/types"
import { isValidMembershipId, validateCancellationDraft, validateReferralDraft } from "../../src/components/tasks/validation"

const sellerIds = mockTaskSellers.map((seller) => seller.id)

describe("task cancellation form validation", () => {
  const validCancellation = {
    attendantName: "Ana Costa",
    memberFullName: "Marcelo Silva",
    email: "MARCELO@EXAMPLE.COM ",
    membershipId: " sp599001123 ",
    mobilePhone: "",
    phone: "",
  }

  it("bloqueia envio sem Atendente da Franquia", () => {
    const result = validateCancellationDraft({ ...validCancellation, attendantName: "   " })
    expect(result.valid).toBe(false)
    expect(result.errors.attendantName).toBe("Informe o atendente da franquia.")
  })

  it("bloqueia envio sem Nome Completo", () => {
    const result = validateCancellationDraft({ ...validCancellation, memberFullName: "   " })
    expect(result.valid).toBe(false)
    expect(result.errors.memberFullName).toBe("Informe o nome completo do filiado.")
  })

  it("bloqueia e-mail inválido", () => {
    const result = validateCancellationDraft({ ...validCancellation, email: "email-invalido" })
    expect(result.valid).toBe(false)
    expect(result.errors.email).toBe("Informe um e-mail válido.")
  })

  it("bloqueia matrícula inválida", () => {
    const result = validateCancellationDraft({ ...validCancellation, membershipId: "SP599123" })
    expect(result.valid).toBe(false)
    expect(result.errors.membershipId).toBe("A matrícula deve seguir o formato SP599 + 6 dígitos.")
  })

  it("aceita matrícula SP599 + 6 dígitos", () => {
    expect(isValidMembershipId("SP599001123")).toBe(true)
  })

  it("aceita celular vazio", () => {
    const result = validateCancellationDraft({ ...validCancellation, mobilePhone: "" })
    expect(result.errors.mobilePhone).toBeUndefined()
  })

  it("aceita telefone vazio", () => {
    const result = validateCancellationDraft({ ...validCancellation, phone: "" })
    expect(result.errors.phone).toBeUndefined()
  })

  it("fixa franquia como CARTAO DE CAMPINAS SUL", () => {
    const result = validateCancellationDraft(validCancellation)
    expect(result.data.franchise).toBe(FIXED_FRANCHISE_NAME)
  })

  it("impede alteração da franquia por não aceitar franquia no draft", () => {
    const result = validateCancellationDraft(validCancellation)
    expect(result.data.franchise).toBe("CARTAO DE CAMPINAS SUL")
  })

  it("inclui a franquia fixa no objeto final", () => {
    const result = validateCancellationDraft(validCancellation)
    expect(result.valid).toBe(true)
    expect(result.data).toMatchObject({ franchise: "CARTAO DE CAMPINAS SUL", email: "marcelo@example.com", membershipId: "SP599001123" })
  })
})

describe("task referral form validation", () => {
  const validReferral = {
    referrerName: "Juliana Prado",
    referrerCpf: "529.982.247-25",
    completedMembershipId: "SP599001123",
    pixKey: "pix-manual",
    useCpfAsPixKey: false,
    sellerId: mockTaskSellers[0].id,
    sellerName: mockTaskSellers[0].name,
  }

  it("bloqueia nome vazio", () => {
    const result = validateReferralDraft({ ...validReferral, referrerName: "   " }, sellerIds)
    expect(result.valid).toBe(false)
    expect(result.errors.referrerName).toBe("Informe o nome de quem indicou.")
  })

  it("bloqueia CPF inválido", () => {
    const result = validateReferralDraft({ ...validReferral, referrerCpf: "111.111.111-11" }, sellerIds)
    expect(result.valid).toBe(false)
    expect(result.errors.referrerCpf).toBe("Informe um CPF válido.")
  })

  it("bloqueia matrícula inválida", () => {
    const result = validateReferralDraft({ ...validReferral, completedMembershipId: "ABC" }, sellerIds)
    expect(result.valid).toBe(false)
    expect(result.errors.completedMembershipId).toBe("A matrícula deve seguir o formato SP599 + 6 dígitos.")
  })

  it("exige chave PIX quando checkbox está desmarcada", () => {
    const result = validateReferralDraft({ ...validReferral, pixKey: "", useCpfAsPixKey: false }, sellerIds)
    expect(result.valid).toBe(false)
    expect(result.errors.pixKey).toBe("Informe a chave PIX ou marque a opção de usar o CPF.")
  })

  it("usa CPF como chave PIX quando checkbox está marcada", () => {
    const result = validateReferralDraft({ ...validReferral, pixKey: "", useCpfAsPixKey: true }, sellerIds)
    expect(result.valid).toBe(true)
    expect(result.data.pixKey).toBe("52998224725")
  })

  it("sincroniza alteração do CPF com chave PIX no payload normalizado", () => {
    const result = validateReferralDraft({ ...validReferral, referrerCpf: "390.533.447-05", pixKey: "52998224725", useCpfAsPixKey: true }, sellerIds)
    expect(result.valid).toBe(true)
    expect(result.data.pixKey).toBe("39053344705")
  })

  it("bloqueia edição efetiva da chave quando usa CPF no payload", () => {
    const result = validateReferralDraft({ ...validReferral, pixKey: "valor-editado", useCpfAsPixKey: true }, sellerIds)
    expect(result.data.pixKey).toBe("52998224725")
  })

  it("exige seleção do vendedor", () => {
    const result = validateReferralDraft({ ...validReferral, sellerId: "", sellerName: "" }, sellerIds)
    expect(result.valid).toBe(false)
    expect(result.errors.sellerId).toBe("Selecione um vendedor.")
  })

  it("lista somente vendedores no mock temporário", () => {
    expect(mockTaskSellers.every((seller) => seller.role === "vendedor")).toBe(true)
  })

  it("cria dados locais normalizados com todos os campos", () => {
    const result = validateReferralDraft(validReferral, sellerIds)
    expect(result.valid).toBe(true)
    expect(result.data).toMatchObject({ referrerName: "Juliana Prado", referrerCpf: "52998224725", completedMembershipId: "SP599001123", pixKey: "pix-manual", sellerId: mockTaskSellers[0].id, sellerName: mockTaskSellers[0].name })
  })
})
