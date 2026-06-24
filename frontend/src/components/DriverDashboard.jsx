import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from './Button';
import { Input } from './Input';
import { MatchingPage } from './MatchingPage';
import { truckApi, loadApi, matchingApi } from '../services/api';
import { 
  Truck, 
  MapPin, 
  IndianRupee, 
  CheckCircle2, 
  Clock, 
  User, 
  ShieldCheck, 
  TrendingUp, 
  Layers, 
  Navigation, 
  FileText, 
  AlertCircle, 
  ArrowRight, 
  Star,
  Settings,
  Search,
  SlidersHorizontal,
  ChevronRight,
  Sparkles
} from 'lucide-react';

export const DriverDashboard = () => {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();

  // Active Tab state: 'home' | 'loads' | 'truck' | 'profile'
  const [activeTab, setActiveTab] = useState('home');

  // Real API states
  const [truckInfo, setTruckInfo] = useState(null);
  const [availableLoads, setAvailableLoads] = useState([]);
  const [activeTrips, setActiveTrips] = useState([]);
  const [completedTrips, setCompletedTrips] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Forms edit state
  const [truckEditForm, setTruckEditForm] = useState({
    truckNumber: '',
    capacity: '',
    truckType: 'Dry Van',
    status: 'active',
    currentLocation: '',
    destination: ''
  });
  const [profileEditForm, setProfileEditForm] = useState({
    name: '',
    phone: '',
    dotNumber: '',
    experience: '',
    licenseClass: ''
  });

  // UI notifications
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');
  const [truckSuccessMsg, setTruckSuccessMsg] = useState('');

  // Telemetry Progress state object mapping: { [loadId]: progressNumber }
  const [telemetryProgress, setTelemetryProgress] = useState(() => {
    const saved = localStorage.getItem('loadlink_telemetry_progress');
    return saved ? JSON.parse(saved) : {};
  });

  // Filters for available loads page
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  // Sync telemetry state with localStorage
  useEffect(() => {
    localStorage.setItem('loadlink_telemetry_progress', JSON.stringify(telemetryProgress));
  }, [telemetryProgress]);

  // -------------------------------------------------------------
  // DATA FETCHING FROM APIs
  // -------------------------------------------------------------

  const fetchDashboardData = useCallback(async () => {
    try {
      // 1. Fetch truck config
      let truck = null;
      try {
        truck = await truckApi.getTruck();
      } catch (err) {
        // If 404, driver doesn't have a truck registered yet
        if (err.message.includes('404') || err.message.includes('No vehicle')) {
          truck = null;
        } else {
          console.error("Failed to load truck:", err);
        }
      }
      setTruckInfo(truck);
      if (truck) {
        setTruckEditForm({
          truckNumber: truck.truckNumber,
          capacity: truck.capacity.toString(),
          truckType: truck.truckType,
          status: truck.status,
          currentLocation: truck.currentLocation,
          destination: truck.destination
        });
      }

      // 2. Fetch available pending loads
      const allLoads = await loadApi.getAllLoads();
      setAvailableLoads(allLoads.filter(l => l.status === 'pending'));

      // 3. Fetch driver's assigned loads (dispatches)
      const myLoads = await loadApi.getDriverLoads();
      setActiveTrips(myLoads.filter(l => l.status === 'in-transit'));
      setCompletedTrips(myLoads.filter(l => l.status === 'completed'));
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    }
  }, []);

  // Initial load
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const initData = async () => {
      setIsLoading(true);
      await fetchDashboardData();
      setIsLoading(false);
    };
    initData();
  }, [user, navigate, fetchDashboardData]);

  // Update profile form when user updates
  useEffect(() => {
    if (user) {
      setProfileEditForm({
        name: user.name || '',
        phone: user.phone || '',
        dotNumber: user.dotNumber || '',
        experience: user.experience || '',
        licenseClass: user.licenseClass || ''
      });
    }
  }, [user]);

  // Telemetry Increment loop for active trips
  useEffect(() => {
    let interval;
    const activeInTransit = activeTrips.filter(t => t.status === 'in-transit');
    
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

          return updated ? next : prev;
        });
      }, 3000);
    }

    return () => clearInterval(interval);
  }, [activeTrips]);

  if (!user) return null;

  // ── Derived stats ───────────────────────────────────────────
  const tripsCompleted = completedTrips.length;
  const earnings = completedTrips.reduce((acc, curr) => acc + (curr.payout || 0), 0);

  // -------------------------------------------------------------
  // HANDLERS
  // -------------------------------------------------------------

  // Accept a load
  const acceptLoad = async (load) => {
    if (truckInfo && truckInfo.status === 'maintenance') {
      alert('Cannot accept hauls. Your truck is marked under maintenance!');
      return;
    }
    try {
      await matchingApi.acceptLoad(load.id);
      setTelemetryProgress(prev => ({ ...prev, [load.id]: 0 }));
      await fetchDashboardData();
      setActiveTab('home'); // Switch tab to home to see progress
    } catch (err) {
      alert(err.message || 'Failed to accept cargo shipment.');
    }
  };

  // Complete a delivery
  const completeTrip = async (tripId, payout) => {
    try {
      await loadApi.completeLoad(tripId);
      setTelemetryProgress(prev => {
        const next = { ...prev };
        delete next[tripId];
        return next;
      });
      await fetchDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to confirm cargo delivery.');
    }
  };

  // Cancel an active trip (return to available board)
  const cancelTrip = async (trip) => {
    try {
      await matchingApi.releaseLoad(trip.id);
      setTelemetryProgress(prev => {
        const next = { ...prev };
        delete next[trip.id];
        return next;
      });
      await fetchDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to cancel cargo shipment.');
    }
  };

  // Create or Edit Truck
  const handleTruckSubmit = async (e) => {
    e.preventDefault();
    try {
      if (truckInfo) {
        await truckApi.updateTruck(truckEditForm);
        setTruckSuccessMsg('Truck configuration updated successfully!');
      } else {
        await truckApi.createTruck(truckEditForm);
        setTruckSuccessMsg('Truck configuration registered successfully!');
      }
      setTimeout(() => setTruckSuccessMsg(''), 3000);
      await fetchDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to save truck configuration.');
    }
  };

  // Edit Profile
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateProfile({
        name: profileEditForm.name,
        phone: profileEditForm.phone,
        dotNumber: profileEditForm.dotNumber,
        experience: profileEditForm.experience,
        licenseClass: profileEditForm.licenseClass
      });
      setProfileSuccessMsg('Driver profile updated successfully!');
      setTimeout(() => setProfileSuccessMsg(''), 3000);
    } catch (err) {
      alert(err.message || 'Failed to update profile.');
    }
  };

  // -------------------------------------------------------------
  // RENDER SECTIONS
  // -------------------------------------------------------------

  const renderDashboardHome = () => {
    const earningsByDay = [
      { day: 'Mon', amount: completedTrips.length > 0 ? Math.floor(earnings * 0.1) : 0 },
      { day: 'Tue', amount: completedTrips.length > 0 ? Math.floor(earnings * 0.15) : 0 },
      { day: 'Wed', amount: completedTrips.length > 0 ? Math.floor(earnings * 0.1) : 0 },
      { day: 'Thu', amount: completedTrips.length > 0 ? Math.floor(earnings * 0.25) : 0 },
      { day: 'Fri', amount: completedTrips.length > 0 ? Math.floor(earnings * 0.2) : 0 },
      { day: 'Sat', amount: completedTrips.length > 0 ? Math.floor(earnings * 0.1) : 0 },
      { day: 'Sun', amount: completedTrips.length > 0 ? Math.floor(earnings * 0.1) : 0 }
    ];

    const maxAmount = Math.max(...earningsByDay.map(d => d.amount));

    return (
      <div className="space-y-8 animate-fadeIn">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-panel card-lift p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 text-left relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-emerald-500/5 rounded-full blur-xl group-hover:scale-125 transition-transform" />
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Gross Earnings</span>
              <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3" /> +12.4%
              </span>
            </div>
            <div className="flex items-center text-slate-900 dark:text-white font-heading font-black text-3xl mt-3">
              <IndianRupee className="w-6 h-6 text-emerald-500 shrink-0" />
              <span>{earnings.toLocaleString('en-IN')}</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">Guaranteed freight clearances</p>
          </div>

          {/* Card 2: Completed trips */}
          <div className="glass-panel card-lift p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 text-left relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-blue-500/5 rounded-full blur-xl group-hover:scale-125 transition-transform" />
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Hauls Completed</span>
              <CheckCircle2 className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-slate-900 dark:text-white font-heading font-black text-3xl mt-3">
              {tripsCompleted}
            </div>
            <p className="text-[11px] text-slate-400 mt-2">All signed electronic PODs</p>
          </div>

          {/* Card 3: Active dispatch progress */}
          <div className="glass-panel card-lift p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 text-left relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-blue-500/5 rounded-full blur-xl group-hover:scale-125 transition-transform" />
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Active Trips</span>
              <Clock className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-slate-900 dark:text-white font-heading font-black text-3xl mt-3 flex items-center gap-2">
              {activeTrips.length}
              {activeTrips.length > 0 && (
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-500 animate-ping" />
              )}
            </div>
            <p className="text-[11px] text-slate-400 mt-2">Loads currently in transit</p>
          </div>

          {/* Card 4: Truck profile status */}
          <div className="glass-panel card-lift p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 text-left relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-purple-500/5 rounded-full blur-xl group-hover:scale-125 transition-transform" />
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Assigned Vehicle</span>
              <Truck className="w-4 h-4 text-purple-500" />
            </div>
            {truckInfo ? (
              <>
                <div className="text-slate-900 dark:text-white font-heading font-bold text-xl mt-4 capitalize flex items-center gap-2">
                  <span>{truckInfo.truckNumber}</span>
                  <span className={`inline-block w-2 h-2 rounded-full 
                    ${truckInfo.status === 'active' ? 'bg-emerald-500' : ''}
                    ${truckInfo.status === 'idle' ? 'bg-amber-500' : ''}
                    ${truckInfo.status === 'maintenance' ? 'bg-red-500' : ''}
                  `} />
                </div>
                <p className="text-[11px] text-slate-400 mt-2 capitalize">{truckInfo.truckType} • {truckInfo.status} status</p>
              </>
            ) : (
              <>
                <div className="text-slate-500 dark:text-slate-400 font-semibold text-sm mt-5">
                  No Truck Registered
                </div>
                <p className="text-[11px] text-slate-400 mt-2">Go to My Truck to configure.</p>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6 text-left">
            <h3 className="font-heading font-bold text-xl text-slate-900 dark:text-white flex items-center gap-2">
              <Navigation className="w-5 h-5 text-cyan-500" /> Active Freight Logs
            </h3>

            {activeTrips.length > 0 ? (
              <div className="space-y-6">
                {activeTrips.map((trip) => {
                  const progress = telemetryProgress[trip.id] || 0;
                  return (
                    <div 
                      key={trip.id} 
                      className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 relative overflow-hidden space-y-5"
                    >
                      <div className="flex justify-between items-center text-xs border-b border-slate-100 dark:border-slate-800/50 pb-3">
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-400">ID: {trip.id}</span>
                          <p className="text-[11px] text-slate-500">{trip.cargo} ({trip.type})</p>
                        </div>
                        <span className="font-extrabold text-emerald-500 text-sm">₹{trip.payout.toLocaleString('en-IN')}</span>
                      </div>

                      <div className="flex items-center justify-between gap-4 py-1.5">
                        <div className="space-y-1">
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Pickup</span>
                          <h4 className="font-semibold text-xs sm:text-sm text-slate-850 dark:text-slate-100">{trip.origin}</h4>
                        </div>
                        <ArrowRight className="w-5 h-5 text-slate-400 shrink-0" />
                        <div className="space-y-1 text-right">
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Dropoff</span>
                          <h4 className="font-semibold text-xs sm:text-sm text-slate-850 dark:text-slate-100">{trip.destination}</h4>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-xs text-slate-500 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/40">
                        <div>
                          <span>Cargo Weight:</span>
                          <p className="font-bold text-slate-700 dark:text-slate-300 mt-0.5">{trip.weight}</p>
                        </div>
                        <div>
                          <span>Telemetry Speed:</span>
                          <p className="font-bold text-slate-700 dark:text-slate-300 mt-0.5">
                            {progress < 100 ? '62 mph (Simulated)' : '0 mph (Arrived)'}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-xs font-semibold">
                          <span className="text-slate-500">Haul Completion Progress:</span>
                          <span className="text-cyan-500">{progress}%</span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-1000 ease-out rounded-full"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex gap-3 pt-1 border-t border-slate-100 dark:border-slate-800/50 mt-4">
                        {progress < 100 ? (
                          <>
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                              <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse" />
                              <span>GPS live tracking is active. Shippers are receiving alerts.</span>
                            </div>
                            <button
                              onClick={() => cancelTrip(trip)}
                              className="ml-auto px-3 py-1.5 rounded-lg border border-red-500/20 text-red-500 hover:bg-red-500/5 text-xs transition-colors active:scale-95"
                            >
                              Cancel Haul
                            </button>
                          </>
                        ) : (
                          <Button 
                            variant="primary" 
                            className="w-full" 
                            onClick={() => completeTrip(trip.id, trip.payout)}
                            icon={FileText}
                          >
                            Verify & Confirm e-POD Delivery
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="glass-panel p-12 text-center text-slate-500 dark:text-slate-400 space-y-3 rounded-2xl border border-slate-200/50 dark:border-slate-800/40">
                <Truck className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
                <p className="text-sm font-semibold">No Active Hauls</p>
                <p className="text-xs max-w-xs mx-auto">Click on the "Available Loads" tab in the menu to search and accept pending delivery loads.</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6 text-left">
            <h3 className="font-heading font-bold text-xl text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-500" /> Weekly Earnings Trend
            </h3>

            <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 space-y-6">
              <div className="flex items-end justify-between h-48 pt-6 border-b border-slate-200 dark:border-slate-800 px-2 relative">
                <div className="absolute left-0 right-0 top-1/4 h-px border-t border-slate-100 dark:border-slate-850/50 pointer-events-none" />
                <div className="absolute left-0 right-0 top-2/4 h-px border-t border-slate-100 dark:border-slate-850/50 pointer-events-none" />
                <div className="absolute left-0 right-0 top-3/4 h-px border-t border-slate-100 dark:border-slate-850/50 pointer-events-none" />

                {earningsByDay.map((dayData, index) => {
                  const percent = maxAmount > 0 ? (dayData.amount / maxAmount) * 100 : 0;
                  return (
                    <div key={index} className="flex flex-col items-center flex-1 group z-10">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 dark:bg-slate-800 text-white text-[10px] px-2 py-0.5 rounded absolute -translate-y-8 font-mono shadow-md border border-slate-700 pointer-events-none">
                        ${dayData.amount}
                      </span>
                      <div 
                        className="w-8 bg-gradient-to-t from-blue-600 to-cyan-400 hover:to-cyan-300 rounded-t-md transition-all duration-300 ease-out group-hover:scale-x-105 shadow-lg shadow-cyan-500/10 group-hover:shadow-cyan-400/20"
                        style={{ height: `${Math.max(percent, 5)}%` }}
                      />
                      <span className="text-[10px] font-bold text-slate-500 mt-2 block">
                        {dayData.day}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between items-center text-xs font-semibold">
                <span className="text-slate-500">Avg. Payout per Haul:</span>
                <span className="text-slate-900 dark:text-white">₹{(tripsCompleted > 0 ? Math.floor(earnings / tripsCompleted) : 0).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAvailableLoads = () => {
    const filteredLoads = availableLoads.filter((load) => {
      const matchQuery = 
        load.origin.toLowerCase().includes(searchQuery.toLowerCase()) ||
        load.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
        load.cargo.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchType = typeFilter === 'All' ? true : load.type === typeFilter;

      return matchQuery && matchType;
    });

    return (
      <div className="space-y-6 text-left animate-fadeIn">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="space-y-1">
            <h3 className="font-heading font-extrabold text-2xl text-slate-900 dark:text-white">
              Open Cargo Board
            </h3>
            <p className="text-xs text-slate-500">
              Browse available dispatcher load offers suited for your vehicle specs.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative flex items-center w-full sm:w-60">
              <Search className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search pickup / drop..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/10"
              />
            </div>

            <div className="relative flex items-center w-full sm:w-44">
              <SlidersHorizontal className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-300 outline-none focus:border-cyan-500 cursor-pointer appearance-none"
              >
                <option value="All">All Trailer Types</option>
                <option value="Reefer">Reefer (Cooling)</option>
                <option value="Dry Van">Dry Van</option>
                <option value="Flatbed">Flatbed</option>
              </select>
            </div>
          </div>
        </div>

        {truckInfo && truckInfo.status === 'maintenance' && (
          <div className="flex items-center gap-2.5 p-4 rounded-xl bg-red-500/10 text-red-500 text-sm border border-red-500/20">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span><strong>Maintenance Mode Active:</strong> Your truck is marked under maintenance. You must change your truck status to "Active" under the <strong>My Truck</strong> tab before accepting load dispatches.</span>
          </div>
        )}

        {filteredLoads.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLoads.map((load) => (
              <div 
                key={load.id} 
                className="glass-panel card-lift p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 flex flex-col justify-between space-y-6 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 group"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-400">ID: {load.id}</span>
                    <span className="font-black text-emerald-500 text-base">₹{load.payout.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="space-y-3 relative before:absolute before:left-[11px] before:top-[12px] before:bottom-[12px] before:w-px before:border-l before:border-dashed before:border-slate-350 dark:before:border-slate-700">
                    <div className="flex items-start gap-3 pl-0.5">
                      <div className="w-5 h-5 rounded-full bg-blue-500/10 text-blue-650 dark:text-blue-400 flex items-center justify-center font-bold text-[9px] border border-blue-500/20 z-10 shrink-0">
                        A
                      </div>
                      <div className="text-xs sm:text-sm">
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider">Origin Pickup</p>
                        <p className="font-semibold text-slate-850 dark:text-slate-100">{load.origin}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 pl-0.5">
                      <div className="w-5 h-5 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold text-[9px] border border-blue-500/20 z-10 shrink-0">
                        B
                      </div>
                      <div className="text-xs sm:text-sm">
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider">Destination drop</p>
                        <p className="font-semibold text-slate-850 dark:text-slate-100">{load.destination}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-855/60 pt-4 space-y-4">
                  <div className="flex justify-between items-center text-xs text-slate-500">
                    <span>Cargo: <strong className="text-slate-700 dark:text-slate-300">{load.cargo}</strong></span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 text-[10px]">{load.type}</span>
                  </div>

                  <div className="flex justify-between items-center gap-3">
                    <span className="text-xs text-slate-500">Weight: <strong>{load.weight}</strong></span>
                    <Button 
                      variant="primary" 
                      size="sm"
                      onClick={() => acceptLoad(load)}
                      disabled={!truckInfo || truckInfo.status === 'maintenance' || activeTrips.length >= 3}
                    >
                      {!truckInfo ? 'Register Truck' : activeTrips.length >= 3 ? 'Active Cap Reached' : 'Accept Cargo'}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-panel p-16 text-center text-slate-500 dark:text-slate-400 space-y-3 rounded-2xl border border-slate-200/50 dark:border-slate-800/40">
            <Search className="w-12 h-12 text-slate-355 dark:text-slate-800 mx-auto" />
            <p className="text-sm font-semibold">No cargo matched your query</p>
            <p className="text-xs max-w-xs mx-auto">Try resetting the search terms or change filters to discover other available loads.</p>
          </div>
        )}
      </div>
    );
  };

  const renderMyTruck = () => {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left animate-fadeIn">
        <div className="lg:col-span-5 space-y-6">
          <h3 className="font-heading font-extrabold text-2xl text-slate-900 dark:text-white">
            Assigned Vehicle
          </h3>

          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 relative overflow-hidden flex flex-col items-center justify-center text-center space-y-6 group">
            <div className="p-8 rounded-full bg-gradient-to-br from-blue-500/10 to-emerald-500/15 border border-blue-500/20 text-blue-500 relative shadow-inner">
              <Truck className="w-16 h-16 transform group-hover:translate-x-1.5 transition-transform duration-300" />
            </div>

            {truckInfo ? (
              <>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">VEHICLE LOG ENTRY</span>
                  <h2 className="font-heading font-black text-3xl text-slate-900 dark:text-white">
                    {truckInfo.truckNumber}
                  </h2>
                </div>

                <div className="w-full grid grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-slate-100 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800 rounded-2xl">
                    <span className="text-slate-400 block">Trailer Class</span>
                    <strong className="text-slate-800 dark:text-white mt-1 block font-heading text-sm">{truckInfo.truckType}</strong>
                  </div>
                  <div className="p-3 bg-slate-100 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800 rounded-2xl">
                    <span className="text-slate-400 block">GVWR Capacity</span>
                    <strong className="text-slate-800 dark:text-white mt-1 block font-heading text-sm">{parseInt(truckInfo.capacity).toLocaleString()} kg</strong>
                  </div>
                </div>

                <div className="w-full grid grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-slate-100 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800 rounded-2xl text-left">
                    <span className="text-slate-400 flex items-center gap-1"><MapPin className="w-3 h-3 text-cyan-500 shrink-0" /> Current Location</span>
                    <strong className="text-slate-850 dark:text-slate-100 mt-1 block text-[11px] truncate" title={truckInfo.currentLocation}>{truckInfo.currentLocation || 'Not Configured'}</strong>
                  </div>
                  <div className="p-3 bg-slate-100 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800 rounded-2xl text-left">
                    <span className="text-slate-400 flex items-center gap-1"><MapPin className="w-3 h-3 text-blue-500 shrink-0" /> Destination</span>
                    <strong className="text-slate-850 dark:text-slate-100 mt-1 block text-[11px] truncate" title={truckInfo.destination}>{truckInfo.destination || 'Not Configured'}</strong>
                  </div>
                </div>

                <div className="w-full flex items-center justify-between border-t border-slate-100 dark:border-slate-855/60 pt-5 text-sm">
                  <span className="text-slate-500 font-medium">Availability Status:</span>
                  <span className={`px-3 py-1 rounded-full font-bold uppercase tracking-wider text-xs flex items-center gap-1.5
                    ${truckInfo.status === 'active' ? 'bg-emerald-500/10 text-emerald-500' : ''}
                    ${truckInfo.status === 'idle' ? 'bg-amber-500/10 text-amber-500' : ''}
                    ${truckInfo.status === 'maintenance' ? 'bg-red-500/10 text-red-500' : ''}
                  `}>
                    <span className={`w-2 h-2 rounded-full 
                      ${truckInfo.status === 'active' ? 'bg-emerald-500 animate-pulse' : ''}
                      ${truckInfo.status === 'idle' ? 'bg-amber-500' : ''}
                      ${truckInfo.status === 'maintenance' ? 'bg-red-500 animate-pulse' : ''}
                    `} />
                    {truckInfo.status}
                  </span>
                </div>
              </>
            ) : (
              <div className="text-center py-6 space-y-2">
                <p className="text-sm font-semibold text-slate-500">No vehicle configuration found.</p>
                <p className="text-xs text-slate-400">Fill in the form on the right to register your truck specs.</p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 shadow-xl space-y-6">
            <h3 className="font-heading font-bold text-xl text-slate-900 dark:text-white">
              {truckInfo ? "Update Truck Log Details" : "Register Your Vehicle"}
            </h3>

            {truckSuccessMsg && (
              <div className="flex items-center gap-2.5 p-4 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-sm border border-emerald-500/20 animate-fadeIn">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{truckSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleTruckSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Truck Number / ID"
                  name="truckNumber"
                  value={truckEditForm.truckNumber}
                  placeholder="e.g. TRK-8822"
                  onChange={(e) => setTruckEditForm(prev => ({ ...prev, truckNumber: e.target.value }))}
                  required
                />
                <Input
                  label="Haul Capacity (kg)"
                  name="capacity"
                  type="number"
                  value={truckEditForm.capacity}
                  placeholder="e.g. 20000"
                  onChange={(e) => setTruckEditForm(prev => ({ ...prev, capacity: e.target.value }))}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Current Location (City, State)"
                  name="currentLocation"
                  value={truckEditForm.currentLocation || ''}
                  placeholder="e.g. Los Angeles, CA"
                  onChange={(e) => setTruckEditForm(prev => ({ ...prev, currentLocation: e.target.value }))}
                  required
                />
                <Input
                  label="Destination Route (City, State)"
                  name="destination"
                  value={truckEditForm.destination || ''}
                  placeholder="e.g. Phoenix, AZ"
                  onChange={(e) => setTruckEditForm(prev => ({ ...prev, destination: e.target.value }))}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Trailer Class Type
                  </label>
                  <select
                    value={truckEditForm.truckType}
                    onChange={(e) => setTruckEditForm(prev => ({ ...prev, truckType: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 text-sm transition-all"
                  >
                    <option value="Dry Van">Dry Van</option>
                    <option value="Reefer">Reefer</option>
                    <option value="Flatbed">Flatbed</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Availability Status
                  </label>
                  <select
                    value={truckEditForm.status}
                    onChange={(e) => setTruckEditForm(prev => ({ ...prev, status: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 text-sm transition-all"
                  >
                    <option value="active">Active (Available for Loads)</option>
                    <option value="idle">Idle (On Break)</option>
                    <option value="maintenance">Maintenance (Cannot Accept Loads)</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-855/60 flex justify-end">
                <Button type="submit" variant="primary">
                  {truckInfo ? "Save Changes" : "Register Spec Profile"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  };

  const renderDriverProfile = () => {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left animate-fadeIn">
        <div className="lg:col-span-5 space-y-6">
          <h3 className="font-heading font-extrabold text-2xl text-slate-900 dark:text-white">
            Driver Credentials
          </h3>

          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 relative overflow-hidden space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-emerald-500 text-white flex items-center justify-center font-heading font-black text-2xl shadow-lg shadow-blue-500/15">
                {user.name.split(' ').map((n) => n[0]).join('')}
              </div>
              <div className="space-y-0.5">
                <h4 className="font-heading font-bold text-lg text-slate-900 dark:text-white">{user.name}</h4>
                <div className="flex items-center gap-1 text-xs text-amber-500 font-bold">
                  <Star className="w-4 h-4 fill-current shrink-0" />
                  <span>{user.rating || 5.0} Rating</span>
                  <span className="text-slate-400 font-medium ml-1">({tripsCompleted} hauls)</span>
                </div>
              </div>
            </div>

            <ul className="space-y-4 border-t border-slate-100 dark:border-slate-855/60 pt-5 text-sm">
              <li className="flex justify-between items-center">
                <span className="text-slate-400 flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-blue-500" /> License Class</span>
                <strong className="text-slate-800 dark:text-white">{user.licenseClass || 'Class A CDL'}</strong>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-slate-400 flex items-center gap-1.5"><FileText className="w-4 h-4 text-blue-500" /> FMCSA DOT ID</span>
                <strong className="text-slate-800 dark:text-white">{user.dotNumber || 'N/A'}</strong>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-slate-400 flex items-center gap-1.5"><Clock className="w-4 h-4 text-blue-500" /> Experience</span>
                <strong className="text-slate-800 dark:text-white">{user.experience || '1 Year'}</strong>
              </li>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 shadow-xl space-y-6">
            <h3 className="font-heading font-bold text-xl text-slate-900 dark:text-white">
              Update Personal Credentials
            </h3>

            {profileSuccessMsg && (
              <div className="flex items-center gap-2.5 p-4 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-sm border border-emerald-500/20 animate-fadeIn">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{profileSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleProfileSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  name="name"
                  value={profileEditForm.name}
                  onChange={(e) => setProfileEditForm(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
                <Input
                  label="Phone Number"
                  name="phone"
                  value={profileEditForm.phone}
                  onChange={(e) => setProfileEditForm(prev => ({ ...prev, phone: e.target.value }))}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="DOT Number Identifier"
                  name="dotNumber"
                  value={profileEditForm.dotNumber}
                  onChange={(e) => setProfileEditForm(prev => ({ ...prev, dotNumber: e.target.value }))}
                  required
                />
                <Input
                  label="Years of Experience"
                  name="experience"
                  value={profileEditForm.experience}
                  onChange={(e) => setProfileEditForm(prev => ({ ...prev, experience: e.target.value }))}
                  required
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
    { id: 'home', name: 'Dashboard Home', icon: Layers },
    { id: 'loads', name: 'Available Loads', icon: Search },
    { id: 'matching', name: 'Cargo Matches', icon: Sparkles },
    { id: 'truck', name: 'My Truck', icon: Truck },
    { id: 'profile', name: 'Driver Profile', icon: User }
  ];

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] space-y-4">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Loading your Driver Console...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-80px)] w-full relative">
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
              Driver Console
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
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === 'truck' && truckInfo) {
                    setTruckEditForm({
                      truckNumber: truckInfo.truckNumber,
                      capacity: truckInfo.capacity.toString(),
                      truckType: truckInfo.truckType,
                      status: truckInfo.status,
                      currentLocation: truckInfo.currentLocation,
                      destination: truckInfo.destination
                    });
                  }
                  if (tab.id === 'profile') {
                    setProfileEditForm({
                      name: user.name || '',
                      phone: user.phone || '',
                      dotNumber: user.dotNumber || '',
                      experience: user.experience || '',
                      licenseClass: user.licenseClass || ''
                    });
                  }
                }}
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

      <div className="md:hidden w-full bg-white dark:bg-slate-900/50 border-b border-slate-200/55 dark:border-slate-800/40 p-3 sticky top-16 z-35 overflow-x-auto flex gap-2 shrink-0 select-none">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id === 'truck' && truckInfo) {
                  setTruckEditForm({
                    truckNumber: truckInfo.truckNumber,
                    capacity: truckInfo.capacity.toString(),
                    truckType: truckInfo.truckType,
                    status: truckInfo.status,
                    currentLocation: truckInfo.currentLocation,
                    destination: truckInfo.destination
                  });
                }
                if (tab.id === 'profile') {
                  setProfileEditForm({
                    name: user.name || '',
                    phone: user.phone || '',
                    dotNumber: user.dotNumber || '',
                    experience: user.experience || '',
                    licenseClass: user.licenseClass || ''
                  });
                }
              }}
              className={`flex items-center gap-1.5 px-4.5 py-2.5 rounded-full text-xs font-bold shrink-0 transition-colors border outline-none
                ${
                  isActive
                    ? 'bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400 border-blue-500/20'
                    : 'bg-transparent text-slate-500 dark:text-slate-400 border-transparent hover:bg-slate-100 dark:hover:bg-slate-800'
                }
              `}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.name.split(' ').pop()}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto">
        <main className="p-6 sm:p-8 lg:p-12">
          {activeTab === 'home' && renderDashboardHome()}
          {activeTab === 'loads' && renderAvailableLoads()}
          {activeTab === 'matching' && (
            <MatchingPage 
              truckInfo={truckInfo}
              availableLoads={availableLoads}
              activeTrips={activeTrips}
              acceptLoad={acceptLoad}
              setActiveTab={setActiveTab}
            />
          )}
          {activeTab === 'truck' && renderMyTruck()}
          {activeTab === 'profile' && renderDriverProfile()}
        </main>
      </div>
    </div>
  );
};
