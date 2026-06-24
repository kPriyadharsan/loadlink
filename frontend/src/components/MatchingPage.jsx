import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  MapPin, 
  ArrowRight, 
  TrendingUp, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  Truck, 
  IndianRupee, 
  Loader2 
} from 'lucide-react';
import { matchingApi } from '../services/api';
import { Button } from './Button';

export const MatchingPage = ({ 
  truckInfo, 
  availableLoads, 
  activeTrips, 
  acceptLoad, 
  setActiveTab 
}) => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isApiMode, setIsApiMode] = useState(false);
  const [acceptingId, setAcceptingId] = useState(null);

  // Helper to normalize location strings for robust comparison
  const normalizeLocation = (loc) => {
    if (!loc) return '';
    return loc.split(',').map(part => part.trim().toLowerCase()).join(',');
  };

  // Load recommendations
  useEffect(() => {
    let active = true;
    const fetchRecommendations = async () => {
      if (!truckInfo) {
        setRecommendations([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        // Attempt to call the real backend API
        const data = await matchingApi.getRecommendations();
        if (active) {
          setRecommendations(data);
          setIsApiMode(true);
          setLoading(false);
        }
      } catch (err) {
        console.warn("Backend matching API unavailable. Falling back to frontend mock matching.", err.message);
        if (active) {
          // Fallback to client-side matching using local state
          setIsApiMode(false);
          runLocalMatching();
        }
      }
    };

    const runLocalMatching = () => {
      if (!truckInfo) {
        setRecommendations([]);
        setLoading(false);
        return;
      }
      // 1. Calculate dynamically remaining available capacity based on active local trips
      const occupiedWeight = activeTrips.reduce((acc, trip) => {
        // Handle formats like "18,500 kg" or numbers
        const weightStr = String(trip.weight || '0').replace(/[^0-9]/g, '');
        return acc + (parseInt(weightStr, 10) || 0);
      }, 0);
      
      const totalCapacity = parseInt(truckInfo.capacity || '45000', 10);
      const availableCapacity = Math.max(0, totalCapacity - occupiedWeight);

      const truckCurr = normalizeLocation(truckInfo.currentLocation);
      const truckDest = normalizeLocation(truckInfo.destination);

      if (!truckCurr || !truckDest) {
        setRecommendations([]);
        setLoading(false);
        return;
      }

      // 2. Filter available loads matching rules:
      // Rule 1: Pickup matches Truck Current Location
      // Rule 2: Drop matches Truck Destination
      // Rule 3: Weight <= Available Capacity
      const matches = availableLoads.filter(load => {
        const loadPickup = normalizeLocation(load.origin || load.pickupLocation);
        const loadDrop = normalizeLocation(load.destination || load.dropLocation);
        const loadWeightStr = String(load.weight || '0').replace(/[^0-9]/g, '');
        const loadWeight = parseInt(loadWeightStr, 10) || 0;

        const pickupMatches = (loadPickup === truckCurr);
        const dropMatches = (loadDrop === truckDest);
        const weightFits = (loadWeight <= availableCapacity);

        return pickupMatches && dropMatches && weightFits;
      }).map(load => {
        const loadWeightStr = String(load.weight || '0').replace(/[^0-9]/g, '');
        const loadWeight = parseInt(loadWeightStr, 10) || 0;
        
        const weightRatio = availableCapacity > 0 ? (loadWeight / availableCapacity) : 0;
        const utilizationPct = Math.min(100, Math.round(weightRatio * 100));
        
        // Match percentage score between 80% and 100%
        const score = 80 + Math.round(weightRatio * 20);

        return {
          load: {
            id: load.id,
            customerId: load.customerId || 'cust-mock-id',
            pickupLocation: load.origin || load.pickupLocation,
            dropLocation: load.destination || load.dropLocation,
            materialType: load.cargo || load.materialType || 'General Freight',
            weight: loadWeight,
            budget: load.payout || load.budget || 0,
            status: load.status || 'pending',
            createdAt: new Date().toISOString(),
            driverId: null
          },
          truck: {
            ...truckInfo,
            availableCapacity: availableCapacity
          },
          matchPercentage: score,
          reasons: [
            `Perfect origin (${truckInfo.currentLocation}) and destination (${truckInfo.destination}) route match.`,
            `Fills ${utilizationPct}% of your vehicle's remaining available capacity (${availableCapacity.toLocaleString()} kg).`
          ]
        };
      });

      // Sort by match percentage descending
      matches.sort((a, b) => b.matchPercentage - a.matchPercentage);
      setRecommendations(matches);
      setLoading(false);
    };

    fetchRecommendations();

    return () => {
      active = false;
    };
  }, [truckInfo, availableLoads, activeTrips]);

  // Handle Accept Load Click
  const handleAcceptLoad = async (rec) => {
    const loadId = rec.load.id;
    setAcceptingId(loadId);
    try {
      if (isApiMode) {
        // Call backend API
        await matchingApi.acceptLoad(loadId);
      }
      
      // Update local state in parent
      // For fallback or sync, we map backend response fields to what parent expects
      const loadToAccept = {
        id: rec.load.id,
        origin: rec.load.pickupLocation,
        destination: rec.load.dropLocation,
        cargo: rec.load.materialType,
        type: rec.truck.truckType || 'Dry Van',
        weight: `${rec.load.weight.toLocaleString()} kg`,
        payout: rec.load.budget,
        status: 'in-transit',
        customerEmail: 'customer@loadlink.com'
      };
      
      acceptLoad(loadToAccept);
    } catch (err) {
      setError(err.message || 'Failed to accept load. Please try again.');
    } finally {
      setAcceptingId(null);
    }
  };

  if (!truckInfo) {
    return (
      <div className="glass p-12 text-center text-slate-500 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 max-w-xl mx-auto space-y-6 mt-8 animate-fadeIn">
        <div className="w-16 h-16 bg-cyan-500/10 text-cyan-500 rounded-full flex items-center justify-center mx-auto border border-cyan-500/20">
          <Truck className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="font-heading font-extrabold text-xl text-slate-900 dark:text-white">
            Active Truck Registration Required
          </h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
            To view dynamically matching cargo consignments, you must first register your vehicle profile and specify your route destination under the <strong>My Truck</strong> tab.
          </p>
        </div>
        <div className="pt-2 flex justify-center">
          <Button 
            variant="primary" 
            onClick={() => setActiveTab('truck')}
            icon={Truck}
          >
            Configure Truck Profile
          </Button>
        </div>
      </div>
    );
  }

  // Occupied capacity calculation for display
  const occupiedWeight = activeTrips.reduce((acc, trip) => {
    const weightStr = String(trip.weight || '0').replace(/[^0-9]/g, '');
    return acc + (parseInt(weightStr, 10) || 0);
  }, 0);
  const totalCapacity = parseInt(truckInfo.capacity || '45000', 10);
  const availableCapacity = Math.max(0, totalCapacity - occupiedWeight);
  const capacityPct = totalCapacity > 0 ? Math.round((occupiedWeight / totalCapacity) * 100) : 0;

  return (
    <div className="space-y-8 animate-fadeIn text-left">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="space-y-1">
          <h3 className="font-heading font-extrabold text-2xl text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-cyan-500" /> Dynamic Cargo Matcher
          </h3>
          <p className="text-xs text-slate-500">
            Real-time engine matching empty-return trucks with optimal cargo routes.
          </p>
        </div>
        <span className={`text-[10px] font-bold px-3 py-1 rounded-full border flex items-center gap-1.5 capitalize
          ${isApiMode 
            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
            : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${isApiMode ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
          {isApiMode ? 'Live Backend API' : 'Simulated Match Mode'}
        </span>
      </div>

      {/* Truck Context & Route Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800/50">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-cyan-500" /> Active Truck Profile
            </h4>
            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded-md border border-slate-200/50 dark:border-slate-800">
              {truckInfo.truckNumber || 'TRK-8822'}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 uppercase block">Current Location</span>
                <span className="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                  {truckInfo.currentLocation || 'Not Configured'}
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-3.5" />
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 uppercase block">Destination Route</span>
                <span className="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  {truckInfo.destination || 'Not Configured'}
                </span>
              </div>
            </div>

            <button 
              onClick={() => setActiveTab('truck')}
              className="px-3 py-1.5 text-xs font-bold text-cyan-500 hover:text-cyan-400 bg-cyan-500/5 rounded-lg border border-cyan-500/10 hover:border-cyan-500/30 transition-all active:scale-95 shrink-0"
            >
              Configure Route
            </button>
          </div>
        </div>

        {/* Capacity Meter */}
        <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 flex flex-col justify-between space-y-4">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-400 uppercase tracking-wider">Weight Capacity</span>
            <span className="font-bold text-slate-900 dark:text-white">
              {occupiedWeight.toLocaleString()} / {totalCapacity.toLocaleString()} kg
            </span>
          </div>

          <div className="space-y-2">
            <div className="w-full h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-1000 ease-out rounded-full"
                style={{ width: `${capacityPct}%` }}
              />
            </div>
            <div className="flex justify-between items-center text-[10px] text-slate-500">
              <span>{capacityPct}% Occupied</span>
              <span>{availableCapacity.toLocaleString()} kg Available</span>
            </div>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-red-500/10 text-red-500 text-sm border border-red-500/20">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Recommendations Board */}
      <div className="space-y-6">
        <h4 className="font-heading font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
          Route Match Recommendations
        </h4>

        {loading ? (
          <div className="glass p-20 text-center rounded-2xl border border-slate-200/50 dark:border-slate-800/40 space-y-4 flex flex-col items-center justify-center">
            <div className="relative flex items-center justify-center">
              <div className="w-16 h-16 rounded-full border-4 border-cyan-500/20 border-t-cyan-500 animate-spin" />
              <Sparkles className="w-6 h-6 text-cyan-500 absolute animate-pulse" />
            </div>
            <p className="text-sm font-semibold text-slate-650 dark:text-slate-350">Scanning Cargo Database...</p>
            <p className="text-xs text-slate-500 max-w-xs">AI matching engine is evaluating shipment weights against your remaining cargo capacity.</p>
          </div>
        ) : recommendations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {recommendations.map((rec) => {
              const load = rec.load;
              const isAccepting = acceptingId === load.id;
              
              return (
                <div 
                  key={load.id} 
                  className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 flex flex-col justify-between space-y-6 hover:shadow-xl hover:shadow-cyan-500/5 hover:border-cyan-500/20 transition-all duration-300 group relative overflow-hidden"
                >
                  {/* Match percentage gradient background overlay */}
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-cyan-500/5 to-transparent pointer-events-none" />

                  <div className="space-y-4">
                    {/* Top Row: ID & Match Percentage */}
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-400">LOAD: {load.id}</span>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-black tracking-wide flex items-center gap-1
                        ${rec.matchPercentage >= 90 
                          ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' 
                          : 'bg-cyan-500/10 text-cyan-500 border border-cyan-500/20'
                        }`}
                      >
                        <TrendingUp className="w-3.5 h-3.5" />
                        {rec.matchPercentage}% Match
                      </span>
                    </div>

                    {/* Route Details */}
                    <div className="space-y-3 relative before:absolute before:left-[11px] before:top-[12px] before:bottom-[12px] before:w-px before:border-l before:border-dashed before:border-slate-350 dark:before:border-slate-700">
                      <div className="flex items-start gap-3 pl-0.5">
                        <div className="w-5 h-5 rounded-full bg-cyan-500/10 text-cyan-500 flex items-center justify-center font-bold text-[9px] border border-cyan-500/20 z-10 shrink-0">
                          A
                        </div>
                        <div className="text-xs sm:text-sm">
                          <p className="text-[9px] text-slate-450 uppercase tracking-wider">Pickup Location</p>
                          <p className="font-semibold text-slate-850 dark:text-slate-100">{load.pickupLocation}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 pl-0.5">
                        <div className="w-5 h-5 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold text-[9px] border border-blue-500/20 z-10 shrink-0">
                          B
                        </div>
                        <div className="text-xs sm:text-sm">
                          <p className="text-[9px] text-slate-450 uppercase tracking-wider">Dropoff Destination</p>
                          <p className="font-semibold text-slate-850 dark:text-slate-100">{load.dropLocation}</p>
                        </div>
                      </div>
                    </div>

                    {/* Matching Reason details */}
                    <ul className="text-left text-xs bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-150/40 dark:border-slate-800/40 space-y-1.5">
                      {rec.reasons.map((reason, idx) => (
                        <li key={idx} className="flex items-start gap-1.5 text-slate-600 dark:text-slate-400">
                          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Pricing and Action */}
                  <div className="border-t border-slate-100 dark:border-slate-850/60 pt-4 flex justify-between items-center gap-4">
                    <div className="text-left">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Contract payout</span>
                      <span className="font-heading font-black text-xl text-emerald-500 flex items-center">
                        <IndianRupee className="w-5 h-5 -mr-0.5 shrink-0" />
                        {load.budget.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right text-xs">
                        <span className="text-slate-400">Weight: </span>
                        <strong className="text-slate-700 dark:text-slate-300 block">{load.weight.toLocaleString()} kg</strong>
                      </div>
                      <Button 
                        variant="primary" 
                        size="sm"
                        onClick={() => handleAcceptLoad(rec)}
                        disabled={isAccepting || truckInfo.status === 'maintenance'}
                        icon={isAccepting ? Loader2 : CheckCircle2}
                      >
                        {isAccepting ? (
                          <span className="flex items-center gap-1">
                            Accepting...
                          </span>
                        ) : 'Accept Load'}
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="glass p-16 text-center text-slate-500 dark:text-slate-400 space-y-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/40">
            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200/20 text-slate-450 dark:text-slate-750 flex items-center justify-center mx-auto">
              <Truck className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <p className="text-base font-bold text-slate-800 dark:text-slate-200">No Matching Cargo Found</p>
              <p className="text-xs max-w-sm mx-auto">
                We couldn't find any open load orders matching your truck's route (<strong>{truckInfo.currentLocation || 'None'} → {truckInfo.destination || 'None'}</strong>) and weight limits.
              </p>
            </div>
            <div className="pt-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setActiveTab('truck')}
              >
                Update Truck Route Coordinates
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
