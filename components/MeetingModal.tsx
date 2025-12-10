import React, { useState, useEffect } from 'react';
import { X, Sparkles, Calendar, Clock, MapPin, Users, Tag as TagIcon, FileText } from 'lucide-react';
import { CreateMeetingDTO, Tag, DEFAULT_TAGS } from '../types';
import { Button } from './Button';
import { generateAgendaSuggestion } from '../services/geminiService';

interface MeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (meeting: CreateMeetingDTO) => void;
  initialData?: CreateMeetingDTO;
}

export const MeetingModal: React.FC<MeetingModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState<CreateMeetingDTO>({
    title: '',
    date: new Date().toISOString().split('T')[0],
    time: '10:00',
    duration: 60,
    agenda: '',
    participants: '',
    location: '',
    tags: []
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [availableTags] = useState<Tag[]>(DEFAULT_TAGS);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData(initialData);
      } else {
        // Reset form
        setFormData({
          title: '',
          date: new Date().toISOString().split('T')[0],
          time: '10:00',
          duration: 60,
          agenda: '',
          participants: '',
          location: '',
          tags: []
        });
      }
    }
  }, [isOpen, initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const toggleTag = (tagId: string) => {
    setFormData(prev => {
      const tags = prev.tags.includes(tagId)
        ? prev.tags.filter(id => id !== tagId)
        : [...prev.tags, tagId];
      return { ...prev, tags };
    });
  };

  const handleGenerateAgenda = async () => {
    if (!formData.title) {
      alert("Por favor, insira um título primeiro.");
      return;
    }
    setIsGenerating(true);
    try {
      const suggestion = await generateAgendaSuggestion(formData.title, formData.agenda || "Reunião de negócios geral");
      setFormData(prev => ({ ...prev, agenda: suggestion }));
    } catch (error) {
      alert("Erro ao gerar pauta. Verifique sua chave de API ou tente novamente.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={onClose}></div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-xl leading-6 font-bold text-gray-900" id="modal-title">
                {initialData ? 'Editar Reunião' : 'Nova Reunião'}
              </h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
                <X className="h-6 w-6" />
              </button>
            </div>

            <form id="meeting-form" onSubmit={handleSubmit} className="space-y-4">
              
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Título da Reunião</label>
                <input
                  type="text"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Ex: Planejamento Trimestral"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                />
              </div>

              {/* Date/Time/Duration Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 flex items-center gap-1">
                    <Calendar className="w-4 h-4" /> Data
                  </label>
                  <input
                    type="date"
                    name="date"
                    required
                    value={formData.date}
                    onChange={handleChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 flex items-center gap-1">
                    <Clock className="w-4 h-4" /> Horário
                  </label>
                  <input
                    type="time"
                    name="time"
                    required
                    value={formData.time}
                    onChange={handleChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Duração (min)</label>
                  <select
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  >
                    <option value="15">15 min</option>
                    <option value="30">30 min</option>
                    <option value="45">45 min</option>
                    <option value="60">1 hora</option>
                    <option value="90">1.5 horas</option>
                    <option value="120">2 horas</option>
                  </select>
                </div>
              </div>

              {/* Location & Participants */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 flex items-center gap-1">
                    <MapPin className="w-4 h-4" /> Local / Link
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Sala 1 ou Google Meet"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 flex items-center gap-1">
                    <Users className="w-4 h-4" /> Participantes
                  </label>
                  <input
                    type="text"
                    name="participants"
                    value={formData.participants}
                    onChange={handleChange}
                    placeholder="email@empresa.com, João..."
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  />
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                  <TagIcon className="w-4 h-4" /> Etiquetas
                </label>
                <div className="flex flex-wrap gap-2">
                  {availableTags.map(tag => (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleTag(tag.id)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                        formData.tags.includes(tag.id)
                          ? `${tag.color} border-transparent ring-2 ring-offset-1 ring-primary-500`
                          : 'bg-white text-gray-500 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {tag.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Agenda / AI Section */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-gray-700 flex items-center gap-1">
                    <FileText className="w-4 h-4" /> Pauta / Descrição
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateAgenda}
                    disabled={isGenerating}
                    className="text-xs flex items-center text-primary-600 hover:text-primary-800 font-medium disabled:opacity-50"
                  >
                    <Sparkles className="w-3 h-3 mr-1" />
                    {isGenerating ? 'Gerando...' : 'Gerar com IA'}
                  </button>
                </div>
                <textarea
                  name="agenda"
                  rows={4}
                  value={formData.agenda}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-primary-500 focus:border-primary-500 sm:text-sm font-mono text-xs leading-relaxed"
                  placeholder="Detalhes da reunião..."
                />
              </div>

            </form>
          </div>
          
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <Button type="submit" form="meeting-form" variant="primary" className="w-full sm:w-auto sm:ml-3">
              Salvar Agendamento
            </Button>
            <Button type="button" variant="secondary" onClick={onClose} className="w-full sm:w-auto mt-3 sm:mt-0">
              Cancelar
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};