import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { 
  Shield, 
  MapPin, 
  Zap, 
  TrendingUp, 
  CheckCircle, 
  ArrowRight, 
  Users, 
  Award, 
  Clock 
} from 'lucide-react';

export const LandingPage = () => {
  const stats = [
    { label: 'Active Fleets', value: '14,800+' },
    { label: 'Loads Dispatched', value: '2.4M Tons' },
    { label: 'Avg. Matching Time', value: '3.8 Min' },
    { label: 'SLA Match Rate', value: '99.8%' }
  ];

  const features = [
    {
      icon: Zap,
      title: 'Algorithmic Matching',
      description: 'Connect shippers with local, vetted carriers instantly. AI-driven matching optimizes route capacity and reduces deadhead miles.'
    },
    {
      icon: MapPin,
      title: 'High-Fidelity Telemetry',
      description: 'Live sensor tracking monitors location, temperature, humidity, and shock anomalies directly from your mobile dashboard.'
    },
    {
      icon: Shield,
      title: 'Secured Custody Ledger',
      description: 'Fully digital bill of lading, electronic proof of delivery (ePOD), and cryptographically signed cargo logs for security.'
    },
    {
      icon: TrendingUp,
      title: 'Dynamic Spot Rates',
      description: 'Get immediate, transparent pricing estimates driven by supply patterns, seasonal logistics peaks, and weather data.'
    }
  ];

  const steps = [
    {
      number: '01',
      title: 'Submit Load Request',
      description: 'Shippers post cargo details, volume, special handling codes, and destination windows via their client dashboard.'
    },
    {
      number: '02',
      title: 'Algorithmic Matching',
      description: 'The LoadLink engine evaluates active certified drivers nearby, selecting the best fit based on vehicle capability and ratings.'
    },
    {
      number: '03',
      title: 'In-Transit Transparency',
      description: 'Track the shipment in real-time. Automated status notifications trigger geo-fenced ETA notifications.'
    },
    {
      number: '04',
      title: 'Instant e-POD Settlement',
      description: 'Digital signatures verify cargo drop-off. Payments are cleared, and automated log reports are archived.'
    }
  ];

  return (
    <div className="flex-1 w-full flex flex-col items-center">
      {/* Hero Section */}
      <section className="relative w-full overflow-hidden py-20 lg:py-32 grid-bg flex flex-col items-center">
        {/* Decorative Gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-[300px] h-[300px] bg-emerald-500/10 dark:bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 dark:bg-blue-500/15 border border-blue-500/20 text-blue-600 dark:text-blue-400 font-semibold text-xs tracking-wider uppercase select-none">
            <Zap className="w-3.5 h-3.5" /> Introducing LoadLink Engine
          </div>

          <h1 className="font-heading font-extrabold text-4xl sm:text-6xl lg:text-7xl leading-tight tracking-tight max-w-4xl mx-auto text-slate-900 dark:text-white">
            The Digital Engine for <span className="bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">Smart Logistics</span>
          </h1>

          <p className="text-slate-600 dark:text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
            Instantly dispatch, track, and secure cargo shipments with an intelligent freight network designed for modern dispatchers and carriers.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto pt-4">
            <Link to="/register" className="w-full sm:w-auto">
              <Button variant="primary" size="lg" className="w-full" icon={ArrowRight}>
                Get Started Now
              </Button>
            </Link>
            <a href="#how-it-works" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full">
                See How It Works
              </Button>
            </a>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-16 max-w-5xl mx-auto">
            {stats.map((stat, i) => (
              <div 
                key={i} 
                className="glass-panel card-lift p-6 rounded-2xl flex flex-col items-center justify-center border border-slate-200/50 dark:border-slate-800/40"
              >
                <span className="font-heading font-black text-3xl sm:text-4xl bg-gradient-to-br from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                  {stat.value}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="w-full py-20 lg:py-28 bg-slate-50 dark:bg-slate-950/20 border-y border-slate-200/40 dark:border-slate-900/40 flex flex-col items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-16">
          <div className="space-y-4">
            <h2 className="font-heading font-extrabold text-3xl sm:text-5xl text-slate-900 dark:text-white">
              Built for Absolute Fleet Visibility
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              Equipped with smart tools designed to keep carriers rolling, customers informed, and cargo secure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {features.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div 
                  key={i} 
                  className="glass-panel card-lift p-8 rounded-3xl text-left flex flex-col sm:flex-row gap-6 border border-slate-200/60 dark:border-slate-800/50 group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-heading font-bold text-xl text-slate-900 dark:text-white">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="w-full py-20 lg:py-28 flex flex-col items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-16">
          <div className="space-y-4">
            <h2 className="font-heading font-extrabold text-3xl sm:text-5xl text-slate-900 dark:text-white">
              Streamlined Flow from Dispatch to Dock
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              Our automated network streamlines administrative overhead so cargo stays in motion.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-left max-w-6xl mx-auto relative">
            {steps.map((step, i) => (
              <div 
                key={i} 
                className="relative group p-6 rounded-2xl border border-slate-100 dark:border-slate-900/60 hover:border-blue-500/30 transition-all duration-300 flex flex-col justify-between"
              >
                <div className="space-y-6">
                  <div className="font-heading font-black text-5xl text-blue-500/10 group-hover:text-blue-500/20 transition-colors">
                    {step.number}
                  </div>
                  <h3 className="font-heading font-bold text-lg text-slate-900 dark:text-white">
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="w-full py-20 bg-gradient-to-r from-slate-900 to-slate-950 text-white relative overflow-hidden flex flex-col items-center">
        {/* Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-blue-500/15 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-8">
          <h2 className="font-heading font-extrabold text-3xl sm:text-5xl">
            Optimized Dispatching is Just One Click Away
          </h2>
          <p className="text-slate-300 text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
            Whether you are managing a national logistics fleet or looking for certified loads to fill your trailers, LoadLink keeps your operations moving.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link to="/register?role=driver" className="w-full sm:w-auto">
              <Button variant="primary" size="lg" className="w-full">
                Register as Driver
              </Button>
            </Link>
            <Link to="/register?role=customer" className="w-full sm:w-auto">
              <Button variant="glass" size="lg" className="w-full text-white">
                Book a Shipment
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
