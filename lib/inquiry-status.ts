export type InquiryTone = "red" | "amber" | "green" | "zinc"

export const inquiryStatus: Record<string, { label: string; tone: InquiryTone }> = {
  new: { label: "Nueva", tone: "red" },
  in_progress: { label: "En proceso", tone: "amber" },
  answered: { label: "Respondida", tone: "green" },
  closed: { label: "Cerrada", tone: "zinc" },
  spam: { label: "Spam", tone: "zinc" },
}

export function inquiryStatusOf(status: string) {
  return inquiryStatus[status] ?? { label: status, tone: "zinc" as InquiryTone }
}
