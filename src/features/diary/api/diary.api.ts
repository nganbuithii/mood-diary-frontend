import { apiClient } from "@/lib/api/api-client";
import { SECOND_MS } from "@/lib/constants/time";
import type {
  DiaryEntryDto,
  SetDiaryFavoriteRequest,
  UpsertDiaryEntryRequest,
} from "@/features/diary/types/diary-entry.types";
import type { DiaryFeedPageDto, DiaryFeedQuery } from "@/features/diary/types/diary-feed.types";
import type {
  ReplyToPageRequest,
  SchedulePageReturnRequest,
  WaitingPagesDto,
} from "@/features/diary/types/page-return.types";
import type { MoodStatsDto } from "@/features/diary/types/mood-stats.types";

const UPSERT_WITH_PHOTOS_TIMEOUT_MS = 90 * SECOND_MS;

export async function getDiaryEntries(month: string): Promise<DiaryEntryDto[]> {
  const { data } = await apiClient.get<DiaryEntryDto[]>("/diaries", { params: { month } });
  return data;
}

export async function getDiaryFeed({ mood, month, favorite, limit, cursor }: DiaryFeedQuery): Promise<DiaryFeedPageDto> {
  const { data } = await apiClient.get<DiaryFeedPageDto>("/diaries/feed", {
    // Leave `favorite` out entirely unless it's on, so the API never sees `favorite=false`.
    params: { mood, month, favorite: favorite || undefined, limit, cursor },
  });
  return data;
}

export async function getMoodStats(month: string): Promise<MoodStatsDto> {
  const { data } = await apiClient.get<MoodStatsDto>("/diaries/stats", { params: { month } });
  return data;
}

export async function getWaitingPages(date: string): Promise<WaitingPagesDto> {
  const { data } = await apiClient.get<WaitingPagesDto>("/diaries/returns", { params: { date } });
  return data;
}

export async function schedulePageReturn({ date, ...plan }: SchedulePageReturnRequest): Promise<DiaryEntryDto> {
  const { data } = await apiClient.put<DiaryEntryDto>(`/diaries/${date}/return`, plan);
  return data;
}

export async function openReturnedPage(date: string): Promise<DiaryEntryDto> {
  const { data } = await apiClient.post<DiaryEntryDto>(`/diaries/${date}/return/open`);
  return data;
}

export async function replyToPage({ date, reply }: ReplyToPageRequest): Promise<DiaryEntryDto> {
  const { data } = await apiClient.put<DiaryEntryDto>(`/diaries/${date}/reply`, { reply });
  return data;
}

export async function upsertDiaryEntry({
  date,
  mood,
  note,
  photos = [],
  songId,
}: UpsertDiaryEntryRequest): Promise<DiaryEntryDto> {
  const formData = new FormData();
  formData.append("date", date);
  formData.append("mood", mood);
  if (note) formData.append("note", note);
  photos.forEach((photo) => formData.append("photos", photo));
  if (songId !== undefined) formData.append("songId", songId);

  const { data } = await apiClient.post<DiaryEntryDto>("/diaries", formData, {
    headers: { "Content-Type": undefined },
    timeout: photos.length > 0 ? UPSERT_WITH_PHOTOS_TIMEOUT_MS : undefined,
  });
  return data;
}

export async function setDiaryFavorite({ date, isFavorite }: SetDiaryFavoriteRequest): Promise<DiaryEntryDto> {
  const { data } = await apiClient.patch<DiaryEntryDto>(`/diaries/${date}/favorite`, { isFavorite });
  return data;
}

export async function deleteDiaryEntry(date: string): Promise<void> {
  await apiClient.delete(`/diaries/${date}`);
}
