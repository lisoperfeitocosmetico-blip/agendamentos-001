import React from 'react';
import { Calendar, Clock, MapPin, CheckCircle, XCircle, Trash2, Edit2 } from 'lucide-react';
import { Meeting, MeetingStatus, DEFAULT_TAGS } from '../types';

interface MeetingCardProps {
  meeting: Meeting;
  onStatusChange: (id: string, status: MeetingStatus) => void;
  onDelete: (id: string) => void;
  onEdit: (meeting: Meeting) => void;
}

export const MeetingCard: React.FC<MeetingCardProps> = ({ meeting, onStatusChange, onDelete, onEdit }) => {
  const statusColors = {
    [MeetingStatus.SCHEDULED]: 'border-l-4 border-l-blue-500',
    [MeetingStatus.COMPLETED]: 'border-l-4 border-l-green-500 opacity-75',
    [MeetingStatus.CANCELLED]: 'border-l-4 border-l-red-500 opacity-60 grayscale',
  };

  const statusBadges = {
    [MeetingStatus.SCHEDULED]: 'bg-blue-100 text-blue-800',
    [MeetingStatus.COMPLETED]: 'bg-green-100 text-green-800',
    [MeetingStatus.CANCELLED]: 'bg-red-100 text-red-800',
  };

  const getTags = () => {
    return meeting.tags.map(tagId => DEFAULT_TAGS.find(t => t.id === tagId)).filter(Boolean);
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden flex flex-col ${statusColors[meeting.status]}`}>
      <div className="p-5 flex-1">
        <div className="flex justify-between items-start mb-2">
          <span className={`px-2 py-0.5 rounded text-xs font-medium uppercase tracking-wide ${statusBadges[meeting.status]}`}>
            {meeting.status}
          </span>
          <div className="flex space-x-1">
            <button onClick={() => onEdit(meeting)} className="text-gray-400 hover:text-blue-600 p-1 rounded hover:bg-blue-50 transition-colors">
              <Edit2 className="w-4 h-4" />
            </button>
            <button onClick={() => onDelete(meeting.id)} className="text-gray-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <h3 className={`text-lg font-bold text-gray-900 mb-1 ${meeting.status === MeetingStatus.CANCELLED ? 'line-through text-gray-500' : ''}`}>
          {meeting.title}
        </h3>

        <div className="flex flex-wrap gap-2 mb-4">
          {getTags().map((tag, idx) => (
            <span key={idx} className={`text-xs px-2 py-0.5 rounded-full ${tag?.color || 'bg-gray-100'}`}>
              {tag?.name}
            </span>
          ))}
        </div>

        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span>{new Date(meeting.date + 'T00:00:00').toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'long' })}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-400" />
            <span>{meeting.time} ({meeting.duration} min)</span>
          </div>
          {meeting.location && (
            <div className="flex items-center gap-2 truncate">
              <MapPin className="w-4 h-4 text-gray-400" />
              <span className="truncate">{meeting.location}</span>
            </div>
          )}
        </div>

        {meeting.agenda && (
            <div className="mt-4 pt-3 border-t border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Pauta</p>
                <p className="text-xs text-gray-600 line-clamp-3 whitespace-pre-line">{meeting.agenda}</p>
            </div>
        )}
      </div>

      <div className="bg-gray-50 px-5 py-3 flex justify-end gap-2 border-t border-gray-100">
        {meeting.status !== MeetingStatus.COMPLETED && (
          <button
            onClick={() => onStatusChange(meeting.id, MeetingStatus.COMPLETED)}
            className="flex items-center text-xs font-medium text-green-600 hover:text-green-800 hover:underline"
          >
            <CheckCircle className="w-4 h-4 mr-1" /> Finalizar
          </button>
        )}
        {meeting.status !== MeetingStatus.CANCELLED && meeting.status !== MeetingStatus.COMPLETED && (
          <button
            onClick={() => onStatusChange(meeting.id, MeetingStatus.CANCELLED)}
            className="flex items-center text-xs font-medium text-red-600 hover:text-red-800 hover:underline"
          >
            <XCircle className="w-4 h-4 mr-1" /> Cancelar
          </button>
        )}
        {meeting.status !== MeetingStatus.SCHEDULED && (
           <button
           onClick={() => onStatusChange(meeting.id, MeetingStatus.SCHEDULED)}
           className="flex items-center text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline"
         >
           Reagendar
         </button> 
        )}
      </div>
    </div>
  );
};