'use client';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import DealCard from './DealCard';

interface Deal {
  id: string;
  title: string;
  description: string;
  amount: number;
  client_name: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface KanbanBoardProps {
  deals: Deal[];
  onEdit: (deal: Deal) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: string) => void;
}

export default function KanbanBoard({ deals, onEdit, onDelete, onStatusChange }: KanbanBoardProps) {
  const columns = [
    { title: 'Pending', color: 'border-yellow-400', bg: 'bg-yellow-50', text: 'text-yellow-700' },
    { title: 'Progress', color: 'border-blue-400', bg: 'bg-blue-50', text: 'text-blue-700' },
    { title: 'Complete', color: 'border-green-400', bg: 'bg-green-50', text: 'text-green-700' },
  ];

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;
    if (destination.droppableId !== source.droppableId) {
      onStatusChange(draggableId, destination.droppableId);
    }
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {columns.map((col) => {
          const colDeals = deals.filter((d) => d.status === col.title);
          return (
            <div key={col.title} className={`rounded-lg border-t-4 ${col.color} bg-gray-50 p-4`}>
              <div className="flex justify-between items-center mb-4">
                <h2 className={`font-bold text-sm uppercase tracking-wide ${col.text}`}>
                  {col.title}
                </h2>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${col.bg} ${col.text}`}>
                  {colDeals.length}
                </span>
              </div>
              <Droppable droppableId={col.title}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`min-h-32 rounded-lg transition-colors duration-200 ${
                      snapshot.isDraggingOver ? 'bg-blue-50 border-2 border-dashed border-blue-300' : ''
                    }`}
                  >
                    {colDeals.length === 0 && !snapshot.isDraggingOver ? (
                      <div className="text-center text-gray-400 text-sm py-8">
                        No deals here
                      </div>
                    ) : (
                      colDeals.map((deal, index) => (
                        <Draggable key={deal.id} draggableId={deal.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`transition-shadow duration-200 ${
                                snapshot.isDragging ? 'shadow-xl rotate-1 opacity-90' : ''
                              }`}
                            >
                              <DealCard
                                deal={deal}
                                onEdit={onEdit}
                                onDelete={onDelete}
                                onStatusChange={onStatusChange}
                              />
                            </div>
                          )}
                        </Draggable>
                      ))
                    )}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
}