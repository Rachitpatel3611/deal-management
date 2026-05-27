'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import API from '../../lib/api';
import KanbanBoard from '../../components/KanbanBoard';
import DealForm from '../../components/DealForm';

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

export default function Dashboard() {
  const router = useRouter();
  const [deals, setDeals] = useState<Deal[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editDeal, setEditDeal] = useState<Deal | null>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token) {
      router.push('/login');
      return;
    }
    if (userData) setUser(JSON.parse(userData));
    fetchDeals();
  }, []);

  const fetchDeals = async () => {
    try {
      const res = await API.get('/deals');
      setDeals(res.data);
    } catch (err) {
      console.error('Failed to fetch deals');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data: any) => {
    try {
      await API.post('/deals', data);
      setShowForm(false);
      fetchDeals();
    } catch (err) {
      console.error('Failed to create deal');
    }
  };

  const handleUpdate = async (data: any) => {
    try {
      await API.put(`/deals/${editDeal?.id}`, data);
      setEditDeal(null);
      fetchDeals();
    } catch (err) {
      console.error('Failed to update deal');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this deal?')) return;
    try {
      await API.delete(`/deals/${id}`);
      fetchDeals();
    } catch (err) {
      console.error('Failed to delete deal');
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      const deal = deals.find((d) => d.id === id);
      if (!deal) return;
      await API.put(`/deals/${id}`, { ...deal, status });
      fetchDeals();
    } catch (err) {
      console.error('Failed to update status');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const filteredDeals = deals.filter(
    (d) =>
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      d.client_name.toLowerCase().includes(search.toLowerCase())
  );

  // Calculations
  const totalPipeline = deals.reduce((sum, d) => sum + Number(d.amount), 0);
  const wonAmount = deals.filter(d => d.status === 'Complete').reduce((sum, d) => sum + Number(d.amount), 0);
  const progressAmount = deals.filter(d => d.status === 'Progress').reduce((sum, d) => sum + Number(d.amount), 0);
  const pendingAmount = deals.filter(d => d.status === 'Pending').reduce((sum, d) => sum + Number(d.amount), 0);
  const avgDealSize = deals.length > 0 ? Math.round(totalPipeline / deals.length) : 0;
  const winRate = deals.length > 0 ? Math.round((deals.filter(d => d.status === 'Complete').length / deals.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Navbar */}
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-blue-600">Deal Manager</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">Welcome, {user?.name}</span>
          <button
            onClick={handleLogout}
            className="text-sm bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="p-6">

        {/* Top Bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Deal Board</h2>
            <p className="text-sm text-gray-500">Manage and track your deals</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <input
              type="text"
              placeholder="Search by title or client..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-64"
            />
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition text-sm whitespace-nowrap"
            >
              + New Deal
            </button>
          </div>
        </div>

        {/* Pipeline Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Total Pipeline</p>
            <p className="text-2xl font-bold text-gray-800">
              ${totalPipeline.toLocaleString()}
            </p>
            <p className="text-xs text-blue-500 mt-1">All deals combined</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Won (Complete)</p>
            <p className="text-2xl font-bold text-green-600">
              ${wonAmount.toLocaleString()}
            </p>
            <p className="text-xs text-green-500 mt-1">
              {deals.filter(d => d.status === 'Complete').length} deals closed
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">In Progress</p>
            <p className="text-2xl font-bold text-blue-600">
              ${progressAmount.toLocaleString()}
            </p>
            <p className="text-xs text-blue-500 mt-1">
              {deals.filter(d => d.status === 'Progress').length} active deals
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Pending</p>
            <p className="text-2xl font-bold text-yellow-600">
              ${pendingAmount.toLocaleString()}
            </p>
            <p className="text-xs text-yellow-500 mt-1">
              {deals.filter(d => d.status === 'Pending').length} pending deals
            </p>
          </div>
        </div>

        {/* Average Deal Size & Win Rate */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Avg Deal Size</p>
            <p className="text-2xl font-bold text-gray-800">
              ${avgDealSize.toLocaleString()}
            </p>
            <p className="text-xs text-gray-400 mt-1">Per deal average</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Win Rate</p>
            <p className="text-2xl font-bold text-gray-800">{winRate}%</p>
            <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2">
              <div
                className="bg-green-500 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${winRate}%` }}
              />
            </div>
            <p className="text-xs text-green-500 mt-1">Deals completed</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Total Deals</p>
            <p className="text-2xl font-bold text-gray-800">{deals.length}</p>
            <p className="text-xs text-gray-400 mt-1">Across all stages</p>
          </div>
        </div>

        {/* Kanban Board */}
        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading deals...</div>
        ) : (
          <KanbanBoard
            deals={filteredDeals}
            onEdit={(deal) => setEditDeal(deal)}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
          />
        )}
      </div>

      {/* Create Deal Form */}
      {showForm && (
        <DealForm
          onSubmit={handleCreate}
          onClose={() => setShowForm(false)}
        />
      )}

      {/* Edit Deal Form */}
      {editDeal && (
        <DealForm
          deal={editDeal}
          onSubmit={handleUpdate}
          onClose={() => setEditDeal(null)}
        />
      )}
    </div>
  );
}