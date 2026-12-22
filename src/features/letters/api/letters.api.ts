import { apiClient } from "@/lib/api/api-client";
import type {
  CreateLetterRequest,
  LetterSummaryDto,
  OpenedLetterDto,
  OpenedSharedLetterDto,
  SendLetterRequest,
  SentLetterDto,
  SharedLetterDto,
} from "@/features/letters/types/letter.types";

export async function listLetters(): Promise<LetterSummaryDto[]> {
  const { data } = await apiClient.get<LetterSummaryDto[]>("/letters");
  return data;
}

export async function createLetter(input: CreateLetterRequest): Promise<LetterSummaryDto> {
  const { data } = await apiClient.post<LetterSummaryDto>("/letters", input);
  return data;
}

export async function openLetter(id: string): Promise<OpenedLetterDto> {
  const { data } = await apiClient.post<OpenedLetterDto>(`/letters/${id}/open`);
  return data;
}

export async function deleteLetter(id: string): Promise<void> {
  await apiClient.delete(`/letters/${id}`);
}

export async function listSentLetters(): Promise<SentLetterDto[]> {
  const { data } = await apiClient.get<SentLetterDto[]>("/sent-letters");
  return data;
}

export async function sendLetter(input: SendLetterRequest): Promise<SentLetterDto> {
  const { data } = await apiClient.post<SentLetterDto>("/sent-letters", input);
  return data;
}

export async function cancelSentLetter(id: string): Promise<void> {
  await apiClient.delete(`/sent-letters/${id}`);
}

export async function getSharedLetter(token: string): Promise<SharedLetterDto> {
  const { data } = await apiClient.get<SharedLetterDto>(`/shared-letters/${encodeURIComponent(token)}`);
  return data;
}

export async function openSharedLetter(token: string): Promise<OpenedSharedLetterDto> {
  const { data } = await apiClient.post<OpenedSharedLetterDto>(`/shared-letters/${encodeURIComponent(token)}/open`);
  return data;
}

export async function stopLetters(token: string): Promise<void> {
  await apiClient.post(`/shared-letters/${encodeURIComponent(token)}/stop`);
}
