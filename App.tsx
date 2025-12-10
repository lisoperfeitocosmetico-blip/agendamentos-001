import React, { useState, useEffect, useMemo } from 'react';
import { Plus, LayoutGrid, List, Calendar as CalendarIcon, Search, SlidersHorizontal, LogOut } from 'lucide-react';
import { Meeting, MeetingStatus, CreateMeetingDTO } from './types';
import { MeetingCard } from './components/MeetingCard';
import { MeetingModal } from './components/MeetingModal';
import { Button } from './components/Button';

const STORAGE_KEY = 'cronos_meetings_v1';

const App: React.FC = () => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | undefined>(undefined);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Load initial data
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setMeetings(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse meetings", e);
      }
    }
  }, []);

  // Persist data
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(meetings));
  }, [meetings]);

  const handleCreateOrUpdate = (data: CreateMeetingDTO) => {
    if (editingMeeting) {
      setMeetings(prev => prev.map(m => m.id === editingMeeting.id ? { ...data, id: m.id, status: m.status } : m));
    } else {
      const newMeeting: Meeting = {
        ...data,
        id: crypto.randomUUID(),
        status: MeetingStatus.SCHEDULED
      };
      setMeetings(prev => [newMeeting, ...prev]);
    }
    setEditingMeeting(undefined);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta reunião?')) {
      setMeetings(prev => prev.filter(m => m.id !== id));
    }
  };

  const handleStatusChange = (id: string, status: MeetingStatus) => {
    setMeetings(prev => prev.map(m => m.id === id ? { ...m, status } : m));
  };

  const handleEditClick = (meeting: Meeting) => {
    setEditingMeeting(meeting);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingMeeting(undefined);
  };

  // Filtering Logic
  const filteredMeetings = useMemo(() => {
    return meetings
      .filter(m => {
        if (filterStatus === 'all') return true;
        return m.status === filterStatus;
      })
      .filter(m => 
        m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.agenda.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => {
        // Sort by Date then Time
        const dateA = new Date(`${a.date}T${a.time}`).getTime();
        const dateB = new Date(`${b.date}T${b.time}`).getTime();
        return dateA - dateB;
      });
  }, [meetings, filterStatus, searchQuery]);

  // Statistics
  const stats = useMemo(() => {
    const total = meetings.length;
    const completed = meetings.filter(m => m.status === MeetingStatus.COMPLETED).length;
    const scheduled = meetings.filter(m => m.status === MeetingStatus.SCHEDULED).length;
    return { total, completed, scheduled };
  }, [meetings]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-gray-900 font-sans">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-200 flex-shrink-0 md:h-screen sticky top-0 z-10 shadow-sm md:shadow-none">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between md:block">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-indigo-700 rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary-500/30">
              <CalendarIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-gray-900">Cronos</h1>
              <p className="text-xs text-gray-500 font-medium">Gestor de Reuniões</p>
            </div>
          </div>
        </div>

        <nav className="p-4 space-y-1 overflow-x-auto flex md:block md:overflow-visible">
          <button 
            onClick={() => setFilterStatus('all')}
            className={`flex items-center w-full px-4 py-3 rounded-lg text-sm font-medium transition-all ${filterStatus === 'all' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <LayoutGrid className="w-5 h-5 mr-3" />
            Todos
            <span className="ml-auto bg-white border px-2 py-0.5 rounded-full text-xs text-gray-500">{stats.total}</span>
          </button>
          <button 
            onClick={() => setFilterStatus(MeetingStatus.SCHEDULED)}
            className={`flex items-center w-full px-4 py-3 rounded-lg text-sm font-medium transition-all ${filterStatus === MeetingStatus.SCHEDULED ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <List className="w-5 h-5 mr-3" />
            Agendados
            <span className="ml-auto bg-white border px-2 py-0.5 rounded-full text-xs text-gray-500">{stats.scheduled}</span>
          </button>
          <button 
            onClick={() => setFilterStatus(MeetingStatus.COMPLETED)}
            className={`flex items-center w-full px-4 py-3 rounded-lg text-sm font-medium transition-all ${filterStatus === MeetingStatus.COMPLETED ? 'bg-green-50 text-green-700' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <LogOut className="w-5 h-5 mr-3" />
            Concluídos
            <span className="ml-auto bg-white border px-2 py-0.5 rounded-full text-xs text-gray-500">{stats.completed}</span>
          </button>
        </nav>

        <div className="p-4 mt-auto hidden md:block">
           <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-4 text-white shadow-lg">
              <p className="text-xs font-semibold opacity-80 mb-1">Dica Pro</p>
              <p className="text-sm">Use a IA para gerar pautas automáticas e economizar tempo.</p>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Seus Agendamentos</h2>
            <p className="text-gray-500 mt-1">Organize seu dia com eficiência e clareza.</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
             <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400 group-focus-within:text-primary-500 transition-colors" />
                </div>
                <input
                  type="text"
                  placeholder="Buscar reuniões..."
                  className="pl-10 pr-4 py-2 w-full sm:w-64 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all shadow-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
             </div>
            <Button onClick={() => setIsModalOpen(true)} icon={<Plus className="w-5 h-5" />}>
              Nova Reunião
            </Button>
          </div>
        </header>

        {/* Meeting Grid */}
        {filteredMeetings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMeetings.map(meeting => (
              <MeetingCard 
                key={meeting.id} 
                meeting={meeting} 
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
                onEdit={handleEditClick}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-2xl border border-dashed border-gray-300">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4 text-gray-300">
               <SlidersHorizontal className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Nenhuma reunião encontrada</h3>
            <p className="text-gray-500 max-w-sm mx-auto mt-2">
              {meetings.length === 0 
                ? "Comece criando sua primeira reunião clicando no botão 'Nova Reunião'." 
                : "Tente ajustar seus filtros de busca."}
            </p>
            {meetings.length === 0 && (
               <Button variant="secondary" className="mt-6" onClick={() => setIsModalOpen(true)}>
                 Criar agora
               </Button>
            )}
          </div>
        )}
      </main>

      <MeetingModal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal}
        onSave={handleCreateOrUpdate}
        initialData={editingMeeting}
      />
    </div>
  );
};

export default App;