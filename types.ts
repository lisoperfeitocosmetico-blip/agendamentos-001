export enum MeetingStatus {
  SCHEDULED = 'Agendado',
  COMPLETED = 'Concluído',
  CANCELLED = 'Cancelado'
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Meeting {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  duration: number; // minutes
  agenda: string;
  participants: string; // Comma separated for simplicity
  tags: string[]; // Array of Tag IDs
  status: MeetingStatus;
  location: string;
}

export type CreateMeetingDTO = Omit<Meeting, 'id' | 'status'>;

export const DEFAULT_TAGS: Tag[] = [
  { id: '1', name: 'Trabalho', color: 'bg-blue-100 text-blue-700' },
  { id: '2', name: 'Pessoal', color: 'bg-green-100 text-green-700' },
  { id: '3', name: 'Urgente', color: 'bg-red-100 text-red-700' },
  { id: '4', name: 'Ideação', color: 'bg-purple-100 text-purple-700' },
  { id: '5', name: 'Cliente', color: 'bg-orange-100 text-orange-700' },
];