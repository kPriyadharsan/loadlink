import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { Button } from './Button';
import { Input } from './Input';
import { loadApi } from '../services/api';
import { 
  Building, 
  MapPin, 
  IndianRupee, 
  CheckCircle2, 
  Clock, 
  User, 
  TrendingUp, 
  Layers, 
  Navigation, 
  FileText, 
  AlertCircle, 
  ArrowRight, 
  Search,
  SlidersHorizontal,
  ChevronRight,
  PlusCircle,
  Phone,
  Briefcase,
  Map,
  ClipboardList,
  Truck
} from 'lucide-react';


export const CustomerDashboard = () => {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();

  // Active Tab state: 'overview' | 'create-request' | 'my-requests' | 'profile'
  const [activeTab, setActiveTab] = useState('overview');

  // Real data state
  const [myLoads, setMyLoads] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Telemetry Progress state object mapping: { [loadId]: progressNumber }
  const [telemetryProgress, setTelemetryProgress] = useState(() => {
    const saved = localStorage.getItem('loadlink_telemetry_progress');
    return saved ? JSON.parse(saved) : {};
  });

  // Filter and Search states for My Requests
  const [requestSearch, setRequestSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Notification states
  const [successMsg, setSuccessMsg] = useState('');
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');

  // -------------------------------------------------------------
  // DATA FETCHING FROM APIs
  // -------------------------------------------------------------

  const fetchCustomerData = useCallback(async () => {
    try {
      const data = await loadApi.getMyLoads();
      setMyLoads(data);
    } catch (err) {
      console.error("Error loading customer loads:", err);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const initData = async () => {
      setIsLoading(true);
      await fetchCustomerData();
      setIsLoading(false);
    };
    initData();
  }, [user, navigate, fetchCustomerData]);

  // Derived stats & states
  const myAvailable = myLoads.filter(l => l.status === 'pending');
  const myActive = myLoads.filter(l => l.status === 'in-transit');
  const myCompleted = myLoads.filter(l => l.status === 'completed');

  const allRequests = myLoads;

  // Telemetry Progress loop (simulated tracking matching the carrier)
  useEffect(() => {
    let interval;
    const activeInTransit = myActive;
    
    if (activeInTransit.length > 0) {
      interval = setInterval(() => {
        setTelemetryProgress((prev) => {
          const next = { ...prev };
          let updated = false;

          activeInTransit.forEach((trip) => {
            const currentVal = next[trip.id] || 0;
            if (currentVal < 100) {
              next[trip.id] = Math.min(currentVal + 10, 100);
              updated = true;
            }
          });

          if (updated) {
            localStorage.setItem('loadlink_telemetry_progress', JSON.stringify(next));
            return next;
          }
          return prev;
        });
      }, 3000);
    }

    return () => clearInterval(interval);
  }, [myActive]);

  // -------------------------------------------------------------
  // FORMS CONFIGURATION (React Hook Form)
  // -------------------------------------------------------------

  // Load Request Form
  const { 
    register: registerRequest, 
    handleSubmit: handleRequestSubmit, 
    formState: { errors: requestErrors },
    reset: resetRequestForm
  } = useForm({
    defaultValues: {
      origin: '',
      destination: '',
      cargo: 'Fresh Produce',
      type: 'Reefer',
      weight: '',
      payout: ''
    }
  });

  // Profile Editor Form
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
    reset: resetProfileForm
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      company: user?.company || '',
      phone: user?.phone || '',
      address: user?.address || ''
    }
  });

  // Reset profile form values if user changes/loads
  useEffect(() => {
    if (user) {
      resetProfileForm({
        name: user.name || '',
        company: user.company || '',
        phone: user.phone || '',
        address: user.address || ''
      });
    }
  }, [user, resetProfileForm]);

  if (!user) return null;

  // ── Derived stats ───────────────────────────────────────────
  const totalBudgetSpent = myCompleted.reduce((acc, curr) => acc + (curr.payout || 0), 0);

  // -------------------------------------------------------------
  // HANDLERS
  // -------------------------------------------------------------

  // Submit new load request
  const onCreateRequest = async (data) => {
    try {
      await loadApi.createLoad({
        origin: data.origin,
        destination: data.destination,
        cargo: data.cargo,
        type: data.type,
        weight: data.weight,
        payout: data.payout
      });
      
      setSuccessMsg(`Load request successfully published!`);
      resetRequestForm();
      await fetchCustomerData();

      setTimeout(() => {
        setSuccessMsg('');
        setActiveTab('my-requests');
      }, 2000);
    } catch (err) {
      alert(err.message || 'Failed to publish load request.');
    }
  };

  // Submit Profile Changes
  const onUpdateProfile = async (data) => {
    try {
      await updateProfile({
        name: data.name,
        company: data.company,
        phone: data.phone,
        address: data.address
      });
      setProfileSuccessMsg('Profile updated successfully!');
      setTimeout(() => setProfileSuccessMsg(''), 3000);
    } catch (err) {
      alert(err.message || 'Failed to update profile.');
    }
  };

  // Customer manually confirms delivery receipt
  const confirmReceipt = async (tripId) => {
    try {
      await loadApi.completeLoad(tripId);
      setTelemetryProgress((prev) => {
        const next = { ...prev };
        delete next[tripId];
        localStorage.setItem('loadlink_telemetry_progress', JSON.stringify(next));
        return next;
      });
      await fetchCustomerData();
    } catch (err) {
      alert(err.message || 'Failed to confirm cargo delivery.');
    }
  };

  // -------------------------------------------------------------
  // DATA FILTERING
  // -------------------------------------------------------------

  const filteredRequests = allRequests.filter(req => {
    const matchQuery = 
      req.id.toLowerCase().includes(requestSearch.toLowerCase()) ||
      req.origin.toLowerCase().includes(requestSearch.toLowerCase()) ||
      req.destination.toLowerCase().includes(requestSearch.toLowerCase()) ||
      req.cargo.toLowerCase().includes(requestSearch.toLowerCase());

    const matchStatus = statusFilter === 'All' ? true : req.status === statusFilter;

    return matchQuery && matchStatus;
  });

  // -------------------------------------------------------------
  // COMPONENT RENDERING
  // -------------------------------------------------------------

  const renderOverview = () => {
    // Custom SVG / CSS Bar Chart showing spending per Cargo Type
    const cargoSpending = myCompleted.reduce((acc, curr) => {
      acc[curr.cargo] = (acc[curr.cargo] || 0) + (curr.payout || 0);
      return acc;
    }, {});

    const chartData = Object.entries(cargoSpending).map(([name, value]) => ({ name, value }));
    const maxSpending = chartData.length > 0 ? Math.max(...chartData.map(d => d.value)) : 0;

    return (
      <div className="space-y-8 animate-fadeIn text-left">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Total requests */}
          <div className="glass-panel card-lift p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 text-left relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-blue-500/5 rounded-full blur-xl group-hover:scale-125 transition-transform" />
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Requests</span>
              <ClipboardList className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-slate-900 dark:text-white font-heading font-black text-3xl mt-3">
              {allRequests.length}
            </div>
            <p className="text-[11px] text-slate-400 mt-2">All posted cargo consignments</p>
          </div>

          {/* Card 2: Active requests */}
          <div className="glass-panel card-lift p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 text-left relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-amber-500/5 rounded-full blur-xl group-hover:scale-125 transition-transform" />
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Active Requests</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-slate-900 dark:text-white font-heading font-black text-3xl mt-3 flex items-center gap-2">
              {myAvailable.length + myActive.length}
              {myActive.length > 0 && (
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-550 animate-pulse" />
              )}
            </div>
            <p className="text-[11px] text-slate-400 mt-2">{myAvailable.length} awaiting carrier, {myActive.length} in transit</p>
          </div>

          {/* Card 3: Completed deliveries */}
          <div className="glass-panel card-lift p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 text-left relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-emerald-500/5 rounded-full blur-xl group-hover:scale-125 transition-transform" />
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Completed Hauls</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-slate-900 dark:text-white font-heading font-black text-3xl mt-3">
              {myCompleted.length}
            </div>
            <p className="text-[11px] text-slate-400 mt-2">Delivered & verified by dispatch</p>
          </div>

          {/* Card 4: Total Spent */}
          <div className="glass-panel card-lift p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 text-left relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-purple-500/5 rounded-full blur-xl group-hover:scale-125 transition-transform" />
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Freight Spend</span>
              <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3" /> Spend Profile
              </span>
            </div>
            <div className="flex items-center text-slate-900 dark:text-white font-heading font-black text-3xl mt-3">
              <IndianRupee className="w-6 h-6 text-emerald-500 shrink-0" />
              <span>{totalBudgetSpent.toLocaleString('en-IN')}</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">Settled logistics expenditure</p>
          </div>
        </div>

        {/* Overview Body: Recent Activity & Cargo Spend Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Recent Activity */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-heading font-bold text-xl text-slate-900 dark:text-white flex items-center gap-2">
                <Navigation className="w-5 h-5 text-blue-500" /> Recent Shipping Requests
              </h3>
              <button 
                onClick={() => setActiveTab('my-requests')} 
                className="text-xs font-semibold text-blue-500 hover:text-blue-600 flex items-center gap-0.5 hover:underline"
              >
                View All <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-4">
              {allRequests.length > 0 ? (
                allRequests.slice(0, 3).map((req) => (
                  <div key={req.id} className="glass-panel card-lift p-5 rounded-xl border border-slate-200/50 dark:border-slate-800/40 flex justify-between items-center group">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-400">ID: {req.id}</span>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider
                          ${req.status === 'pending' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20' : ''}
                          ${req.status === 'in-transit' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : ''}
                          ${req.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : ''}
                        `}>
                          {req.status === 'in-transit' ? 'in transit' : req.status}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        {req.origin.split(',')[0]} <ArrowRight className="w-3.5 h-3.5 text-slate-400" /> {req.destination.split(',')[0]}
                      </p>
                      <p className="text-xs text-slate-500">{req.cargo} • {req.weight}</p>
                    </div>

                    <div className="text-right">
                      <p className="font-heading font-black text-slate-900 dark:text-white">₹{req.payout.toLocaleString('en-IN')}</p>
                      <p className="text-[10px] text-slate-400">
                        {req.status === 'pending' && 'Awaiting Driver'}
                        {req.status === 'in-transit' && `Driver: ${req.assignedDriver}`}
                        {req.status === 'completed' && 'Delivered'}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="glass-panel p-12 text-center text-slate-500 rounded-2xl border border-slate-200/50 dark:border-slate-800/40">
                  <ClipboardList className="w-10 h-10 mx-auto text-slate-355 dark:text-slate-700 mb-2" />
                  <p className="text-sm font-semibold">No load requests yet</p>
                  <Button variant="primary" size="sm" className="mt-3" onClick={() => setActiveTab('create-request')} icon={PlusCircle}>
                    Create Load Request
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Cargo Spend Chart Panel */}
          <div className="lg:col-span-5 space-y-6">
            <h3 className="font-heading font-bold text-xl text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-500" /> Spent Cargo Profile
            </h3>

            <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 space-y-6">
              {chartData.length > 0 ? (
                <div className="space-y-4">
                  {chartData.map((data, index) => {
                    const widthPercent = maxSpending > 0 ? (data.value / maxSpending) * 100 : 0;
                    return (
                      <div key={index} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                          <span>{data.name}</span>
                          <span>₹{data.value.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
                            style={{ width: `${widthPercent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="h-48 flex flex-col justify-center items-center text-slate-500 text-xs text-center border-2 border-dashed border-slate-200 dark:border-slate-850 rounded-xl">
                  <FileText className="w-8 h-8 text-slate-300 dark:text-slate-700 mb-2" />
                  <span>No completed deliveries to map spending trends.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderCreateRequest = () => {
    return (
      <div className="max-w-2xl mx-auto space-y-6 text-left animate-fadeIn">
        <div className="space-y-1">
          <h3 className="font-heading font-extrabold text-2xl text-slate-900 dark:text-white">
            Create Freight Load Request
          </h3>
          <p className="text-xs text-slate-500">
            Publish a dispatch order to the carrier network. Drivers will claim it in real-time.
          </p>
        </div>

        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 shadow-xl space-y-6">
          {successMsg && (
            <div className="flex items-center gap-2.5 p-4 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-sm border border-emerald-500/20 animate-fadeIn">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleRequestSubmit(onCreateRequest)} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Pickup Location"
                placeholder="City, ST (e.g. Los Angeles, CA)"
                error={requestErrors.origin?.message}
                required
                icon={MapPin}
                {...registerRequest('origin', {
                  required: 'Pickup location is required',
                  minLength: { value: 3, message: 'Must be at least 3 characters' }
                })}
              />

              <Input
                label="Dropoff Location"
                placeholder="City, ST (e.g. Phoenix, AZ)"
                error={requestErrors.destination?.message}
                required
                icon={MapPin}
                {...registerRequest('destination', {
                  required: 'Dropoff location is required',
                  minLength: { value: 3, message: 'Must be at least 3 characters' }
                })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Material Type Select */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 select-none">
                  Material Type <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Briefcase className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 pointer-events-none" />
                  <select
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 text-sm cursor-pointer appearance-none"
                    {...registerRequest('cargo', { required: true })}
                  >
                    <option value="Fresh Produce">Fresh Produce</option>
                    <option value="Automotive Parts">Automotive Parts</option>
                    <option value="Industrial Cables">Industrial Cables</option>
                    <option value="Pharmaceuticals">Pharmaceuticals</option>
                    <option value="Consumer Electronics">Consumer Electronics</option>
                    <option value="Construction Steel">Construction Steel</option>
                    <option value="General Freight">General Freight</option>
                  </select>
                </div>
              </div>

              {/* Trailer Type Select */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 select-none">
                  Trailer Class Required <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Truck className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 pointer-events-none" />
                  <select
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 text-sm cursor-pointer appearance-none"
                    {...registerRequest('type', { required: true })}
                  >
                    <option value="Reefer">Reefer (Temperature Controlled)</option>
                    <option value="Dry Van">Dry Van (Standard Trailer)</option>
                    <option value="Flatbed">Flatbed (Heavy/Oversized Cargo)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Weight (kg)"
                type="number"
                placeholder="e.g. 5000"
                error={requestErrors.weight?.message}
                required
                icon={Layers}
                {...registerRequest('weight', {
                  required: 'Cargo weight is required',
                  min: { value: 1, message: 'Weight must be greater than 0' }
                })}
              />

              <Input
                label="Budget (INR)"
                type="number"
                placeholder="e.g. 25000"
                error={requestErrors.payout?.message}
                required
                icon={IndianRupee}
                {...registerRequest('payout', {
                  required: 'Budget payout is required',
                  min: { value: 1, message: 'Budget must be greater than 0' }
                })}
              />
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-855/60 flex justify-end">
              <Button type="submit" variant="primary" icon={PlusCircle}>
                Publish Load Request
              </Button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const renderMyRequests = () => {
    return (
      <div className="space-y-6 text-left animate-fadeIn">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="space-y-1">
            <h3 className="font-heading font-extrabold text-2xl text-slate-900 dark:text-white">
              My Logistics Orders
            </h3>
            <p className="text-xs text-slate-500">
              Track the dispatch, live transit progress, and electronic receipt logs.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            {/* Search Input */}
            <div className="relative flex items-center w-full sm:w-60">
              <Search className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search requests..."
                value={requestSearch}
                onChange={(e) => setRequestSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/10"
              />
            </div>

            {/* Dropdown status filter */}
            <div className="relative flex items-center w-full sm:w-44">
              <SlidersHorizontal className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-300 outline-none focus:border-cyan-500 cursor-pointer appearance-none"
              >
                <option value="All">All Statuses</option>
                <option value="pending">Awaiting Driver</option>
                <option value="in-transit">In Transit</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
        </div>

        {/* List of Requests */}
        {filteredRequests.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredRequests.map((req) => {
              const progress = telemetryProgress[req.id] || 0;
              return (
                <div key={req.id} className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 flex flex-col justify-between space-y-5 relative overflow-hidden group">
                  
                  {/* Status Banner */}
                  <div className="flex justify-between items-center text-xs pb-3 border-b border-slate-100 dark:border-slate-855/50">
                    <span className="font-bold text-slate-400">ID: {req.id}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest border
                      ${req.status === 'pending' ? 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20' : ''}
                      ${req.status === 'in-transit' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : ''}
                      ${req.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : ''}
                    `}>
                      {req.status === 'in-transit' ? 'in transit' : req.status}
                    </span>
                  </div>

                  {/* Route details */}
                  <div className="flex items-center justify-between gap-4 py-1.5">
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Pickup Point</span>
                      <h4 className="font-semibold text-xs sm:text-sm text-slate-800 dark:text-slate-100">{req.origin}</h4>
                    </div>
                    <ArrowRight className="w-5 h-5 text-slate-400 shrink-0" />
                    <div className="space-y-1 text-right">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Dropoff Point</span>
                      <h4 className="font-semibold text-xs sm:text-sm text-slate-800 dark:text-slate-100">{req.destination}</h4>
                    </div>
                  </div>

                  {/* Cargo details */}
                  <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-500 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/40">
                    <div>
                      <span>Cargo Type:</span>
                      <p className="font-bold text-slate-700 dark:text-slate-300 mt-0.5 truncate">{req.cargo}</p>
                    </div>
                    <div>
                      <span>Weight:</span>
                      <p className="font-bold text-slate-700 dark:text-slate-300 mt-0.5">{req.weight}</p>
                    </div>
                    <div>
                      <span>Budget:</span>
                      <p className="font-bold text-emerald-500 mt-0.5">₹{req.payout.toLocaleString('en-IN')}</p>
                    </div>
                  </div>

                  {/* Driver and Telemetry section */}
                  {req.status === 'pending' && (
                    <div className="flex items-center gap-2 p-3 bg-cyan-500/5 rounded-xl border border-cyan-500/10 text-xs">
                      <div className="w-2 h-2 bg-cyan-500 rounded-full animate-ping shrink-0" />
                      <span className="text-slate-600 dark:text-slate-400">Awaiting dispatch acceptance from carrier network.</span>
                    </div>
                  )}

                  {req.status === 'in-transit' && (
                    <div className="space-y-4 pt-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500 flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-amber-500" /> Carrier Assigned: <strong>{req.assignedDriver || "Marcus Vance"}</strong>
                        </span>
                        <span className="text-cyan-500 font-bold">{progress}%</span>
                      </div>
                      
                      <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-amber-500 to-cyan-400 transition-all duration-1000"
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      {progress === 100 && (
                        <Button 
                          variant="primary" 
                          size="sm" 
                          className="w-full"
                          onClick={() => confirmReceipt(req.id)}
                          icon={CheckCircle2}
                        >
                          Confirm Cargo Receipt
                        </Button>
                      )}
                    </div>
                  )}

                  {req.status === 'completed' && (
                    <div className="flex items-center gap-2.5 p-3 bg-emerald-500/5 rounded-xl border border-emerald-500/10 text-xs text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>
                        Delivered by <strong>{req.assignedDriver || "Marcus Vance"}</strong> on {new Date(req.completedAt || req.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        ) : (
          <div className="glass-panel p-16 text-center text-slate-500 dark:text-slate-400 space-y-3 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 animate-fadeIn">
            <ClipboardList className="w-12 h-12 text-slate-350 dark:text-slate-800 mx-auto" />
            <p className="text-sm font-semibold">No records found matching filters</p>
            <p className="text-xs max-w-xs mx-auto">Publish new load orders to see active freight tracking logs.</p>
          </div>
        )}
      </div>
    );
  };

  const renderProfile = () => {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left animate-fadeIn">
        {/* Profile visual badge */}
        <div className="lg:col-span-5 space-y-6">
          <h3 className="font-heading font-extrabold text-2xl text-slate-900 dark:text-white">
            Customer Profile Info
          </h3>

          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 relative overflow-hidden space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-emerald-500 text-white flex items-center justify-center font-heading font-black text-2xl shadow-lg shadow-blue-500/15">
                {user.name.split(' ').map((n) => n[0]).join('')}
              </div>
              <div className="space-y-0.5">
                <h4 className="font-heading font-bold text-lg text-slate-900 dark:text-white">{user.name}</h4>
                <div className="flex items-center gap-1 text-xs text-blue-500 dark:text-blue-405 font-bold uppercase tracking-wider">
                  <Building className="w-4 h-4 shrink-0" />
                  <span>Shipper Account</span>
                </div>
              </div>
            </div>

            <ul className="space-y-4 border-t border-slate-100 dark:border-slate-855/60 pt-5 text-sm">
              <li className="flex justify-between items-start gap-4">
                <span className="text-slate-400 flex items-center gap-1.5 shrink-0"><Building className="w-4 h-4 text-blue-500" /> Company</span>
                <strong className="text-slate-800 dark:text-white text-right">{user.company || 'Sarah Jenkins Logistics'}</strong>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-slate-400 flex items-center gap-1.5"><Phone className="w-4 h-4 text-blue-500" /> Phone</span>
                <strong className="text-slate-800 dark:text-white">{user.phone}</strong>
              </li>
              <li className="flex justify-between items-start gap-4">
                <span className="text-slate-400 flex items-center gap-1.5 shrink-0"><Map className="w-4 h-4 text-blue-500" /> Address</span>
                <strong className="text-slate-855 dark:text-white text-right text-xs max-w-xs">{user.address || '1200 Logistics Blvd, Suite A, Atlanta, GA'}</strong>
              </li>
            </ul>
          </div>
        </div>

        {/* Profile Editor */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 shadow-xl space-y-6">
            <h3 className="font-heading font-bold text-xl text-slate-900 dark:text-white">
              Update Shippers Credentials
            </h3>

            {profileSuccessMsg && (
              <div className="flex items-center gap-2.5 p-4 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-sm border border-emerald-500/20 animate-fadeIn">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{profileSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleProfileSubmit(onUpdateProfile)} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  placeholder="e.g. Sarah Jenkins"
                  error={profileErrors.name?.message}
                  required
                  {...registerProfile('name', { required: 'Name is required' })}
                />
                <Input
                  label="Phone Number"
                  placeholder="e.g. 555-0199"
                  error={profileErrors.phone?.message}
                  required
                  {...registerProfile('phone', { required: 'Phone number is required' })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Company Name"
                  placeholder="e.g. Sarah Jenkins Logistics"
                  error={profileErrors.company?.message}
                  required
                  {...registerProfile('company', { required: 'Company is required' })}
                />
                <Input
                  label="Address"
                  placeholder="e.g. 1200 Logistics Blvd, Atlanta, GA"
                  error={profileErrors.address?.message}
                  required
                  {...registerProfile('address', { required: 'Address is required' })}
                />
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-855/60 flex justify-end">
                <Button type="submit" variant="primary">
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: Layers },
    { id: 'create-request', name: 'Create Request', icon: PlusCircle },
    { id: 'my-requests', name: 'My Requests', icon: ClipboardList },
    { id: 'profile', name: 'My Profile', icon: User }
  ];

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] space-y-4">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Loading Shipper Console...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-80px)] w-full relative">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 border-r border-slate-200/30 dark:border-slate-800/20 bg-slate-50/50 dark:bg-slate-950/20 p-6 space-y-6 shrink-0 relative z-20">
        <div className="flex items-center gap-3 border-b border-slate-200/40 dark:border-slate-800/20 pb-5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-emerald-500 text-white flex items-center justify-center font-heading font-black shadow-md shadow-blue-500/10">
            {user.name.split(' ').map((n) => n[0]).join('')}
          </div>
          <div className="text-left leading-tight truncate">
            <h4 className="font-heading font-bold text-sm text-slate-900 dark:text-white truncate">
              {user.name}
            </h4>
            <span className="text-[10px] text-blue-500 dark:text-blue-405 font-bold tracking-wider uppercase select-none">
              Shipper Console
            </span>
          </div>
        </div>

        <nav className="flex-1 flex flex-col gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-between w-full px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 select-none outline-none
                  ${
                    isActive
                      ? 'bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400 border border-blue-500/10 shadow-sm'
                      : 'text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 border border-transparent hover:bg-slate-100/50 dark:hover:bg-slate-905/30'
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.name}</span>
                </div>
                {isActive && <ChevronRight className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Navigation for Mobile */}
      <div className="md:hidden w-full bg-white dark:bg-slate-900/50 border-b border-slate-200/55 dark:border-slate-800/40 p-3 sticky top-16 z-35 overflow-x-auto flex gap-2 shrink-0 select-none">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-4.5 py-2.5 rounded-full text-xs font-bold shrink-0 transition-colors border outline-none
                ${
                  isActive
                    ? 'bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400 border-blue-500/20'
                    : 'bg-transparent text-slate-500 dark:text-slate-400 border-transparent hover:bg-slate-100 dark:hover:bg-slate-850'
                }
              `}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.name.split(' ').pop()}</span>
            </button>
          );
        })}
      </div>

      {/* Main Body */}
      <div className="flex-1 overflow-y-auto">
        <main className="p-6 sm:p-8 lg:p-12">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'create-request' && renderCreateRequest()}
          {activeTab === 'my-requests' && renderMyRequests()}
          {activeTab === 'profile' && renderProfile()}
        </main>
      </div>
    </div>
  );
};
