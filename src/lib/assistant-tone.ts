export type AssistantTone = "warm" | "concise" | "professional" | "friendly";

export interface AssistantToneInfo {
  id: AssistantTone;
  label: string;
  description: string;
  /** Chèn vào chỉ dẫn hệ thống gửi cho Gemini, mô tả giọng điệu cần trả lời */
  promptInstruction: string;
}

export const ASSISTANT_TONES: AssistantToneInfo[] = [
  {
    id: "warm",
    label: "Ấm áp, trấn an",
    description: "Nhẹ nhàng, động viên — mặc định",
    promptInstruction: "giọng điệu ấm áp, trấn an",
  },
  {
    id: "concise",
    label: "Ngắn gọn, đi thẳng vấn đề",
    description: "Súc tích, không vòng vo",
    promptInstruction: "giọng điệu ngắn gọn, đi thẳng vào vấn đề, không vòng vo dài dòng",
  },
  {
    id: "professional",
    label: "Chuyên nghiệp, nghiêm túc",
    description: "Như một chuyên gia tư vấn",
    promptInstruction: "giọng điệu chuyên nghiệp, nghiêm túc như một chuyên gia tư vấn xây dựng",
  },
  {
    id: "friendly",
    label: "Thân thiện, gần gũi",
    description: "Như bạn bè trò chuyện",
    promptInstruction: "giọng điệu thân thiện, gần gũi như bạn bè trò chuyện",
  },
];

export const DEFAULT_ASSISTANT_TONE: AssistantTone = "warm";

export function assistantToneInstruction(tone: string | undefined): string {
  const found = ASSISTANT_TONES.find((t) => t.id === tone);
  return (found ?? ASSISTANT_TONES.find((t) => t.id === DEFAULT_ASSISTANT_TONE)!).promptInstruction;
}
