'use client';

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

interface DealCardProps {
  deal: Deal;
  onEdit: (deal: Deal) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: string) => void;
}

export default function DealCard({ deal, onEdit, onDelete, onStatusChange }: DealCardProps) {
  const statusColors: { [key: string]: string } = {
    Pending: 'bg-yellow-100 text-yellow-800',
    Progress: 'bg-blue-100 text-blue-800',
    Complete: 'bg-green-100 text-green-800',
  };

  const nextStatus: { [key: string]: string } = {
    Pending: 'Progress',
    Progress: 'Complete',
    Complete: 'Pending',
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-4 mb-3 border border-gray-200 hover:shadow-md transition">
      {/* Title and Status */}
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-gray-800 text-sm">{deal.title}</h3>
        <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[deal.status]}`}>
          {deal.status}
        </span>
      </div>

      {/* Client and Amount */}
      <div className="grid grid-cols-2 gap-2 mb-2">
        <div className="bg-gray-50 rounded-lg p-2 border border-gray-100">
          <p className="text-xs text-gray-400 uppercase tracking-wide font-medium mb-1">Client</p>
          <p className="text-sm font-semibold text-gray-700 truncate">{deal.client_name}</p>
        </div>
        <div className="bg-green-50 rounded-lg p-2 border border-green-100">
          <p className="text-xs text-green-500 uppercase tracking-wide font-medium mb-1">Amount</p>
          <p className="text-sm font-bold text-green-700">${Number(deal.amount).toLocaleString()}</p>
        </div>
      </div>

      {/* Description */}
      {deal.description && (
        <p className="text-xs text-gray-400 mb-2 line-clamp-2">{deal.description}</p>
      )}

      {/* Dates */}
      <div className="bg-gray-50 rounded-lg p-2 mb-3 border border-gray-100">
        <div className="flex justify-between">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">Created</p>
            <p className="text-xs font-semibold text-gray-600">{formatDate(deal.created_at)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">Updated</p>
            <p className="text-xs font-semibold text-gray-600">{formatDate(deal.updated_at)}</p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => onStatusChange(deal.id, nextStatus[deal.status])}
          className="flex-1 text-xs bg-blue-600 text-white py-1.5 px-2 rounded-lg hover:bg-blue-700 transition font-medium"
        >
          → {nextStatus[deal.status]}
        </button>
        <button
          onClick={() => onEdit(deal)}
          className="text-xs bg-gray-100 text-gray-600 py-1.5 px-3 rounded-lg hover:bg-gray-200 transition font-medium"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(deal.id)}
          className="text-xs bg-red-50 text-red-600 py-1.5 px-3 rounded-lg hover:bg-red-100 transition font-medium"
        >
          Delete
        </button>
      </div>
    </div>
  );
}