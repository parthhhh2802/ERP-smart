import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home, Users, Package, ShoppingCart, Truck, CreditCard, LayoutDashboard, Settings, Bell, Search } from 'lucide-react';

function App() {
  const location = useLocation();

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Sidebar Focus Layer */}
      <aside className="w-[280px] bg-slate-900 text-slate-300 flex flex-col transition-all relative z-20 shadow-2xl">
        <div className="p-8 pb-6 border-b border-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-blue-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <LayoutDashboard size={22} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent">
              SmartBiz
            </h1>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1 custom-scrollbar">
          <NavItem to="/" icon={<Home size={20} />} label="Dashboard" active={location.pathname === '/'} />
          
          <div className="pt-6 pb-2 px-4 text-xs font-semibold text-slate-500 tracking-wider uppercase">Business</div>
          <NavItem to="/customers" icon={<Users size={20} />} label="Customers" active={location.pathname === '/customers'} />
          <NavItem to="/products" icon={<Package size={20} />} label="Products" active={location.pathname === '/products'} />
          <NavItem to="/orders" icon={<ShoppingCart size={20} />} label="Sales Orders" active={location.pathname === '/orders'} />
          <NavItem to="/suppliers" icon={<Truck size={20} />} label="Suppliers" active={location.pathname === '/suppliers'} />
          
          <div className="pt-6 pb-2 px-4 text-xs font-semibold text-slate-500 tracking-wider uppercase">Finance</div>
          <NavItem to="/invoices" icon={<CreditCard size={20} />} label="Invoices" active={location.pathname === '/invoices'} />
        </nav>

        {/* User Profile Footer */}
        <div className="p-4 border-t border-slate-800/50">
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-800/50 transition-colors cursor-pointer group">
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-white font-bold group-hover:bg-indigo-500 transition-colors">
              P
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">Parth Admin</p>
              <p className="text-xs text-slate-400 truncate">admin@smartbiz.com</p>
            </div>
            <Settings size={18} className="text-slate-500 group-hover:text-white transition-colors" />
          </div>
        </div>
      </aside>

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col relative min-w-0 bg-slate-50">
        
        {/* Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200/60 flex items-center px-8 justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4 bg-slate-100/80 hover:bg-slate-100 transition-colors px-4 py-2.5 rounded-2xl w-96 max-w-full border border-slate-200/50">
            <Search size={18} className="text-slate-400" />
            <input 
              type="text" 
              placeholder="Search across ERP..." 
              className="bg-transparent border-none outline-none text-sm w-full font-medium placeholder:text-slate-400 text-slate-700" 
            />
          </div>
          <div className="flex items-center gap-6">
            <button className="relative text-slate-400 hover:text-slate-600 transition-colors">
              <Bell size={22} />
              <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-rose-500 border-2 border-white rounded-full"></span>
            </button>
          </div>
        </header>

        {/* Dynamic Route Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50/50 p-8">
          <div className="max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<DashboardView />} />
              <Route path="/customers" element={<PlaceholderModule title="Customers Management" desc="Manage active customers, leads, and historical interactions." />} />
              <Route path="/products" element={<PlaceholderModule title="Inventory & Products" desc="Manage SKUs, dynamic pricing, and stock limits." />} />
              <Route path="/orders" element={<PlaceholderModule title="Sales Orders" desc="Process and fulfill incoming orders smoothly." />} />
              <Route path="/suppliers" element={<PlaceholderModule title="Suppliers" desc="Handle vendor profiles and purchase routing." />} />
              <Route path="/invoices" element={<PlaceholderModule title="Billing & Invoicing" desc="Manage taxes and active revenue lines." />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}

function NavItem({ to, icon, label, active }) {
  return (
    <Link 
      to={to} 
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
        active 
          ? 'bg-indigo-500/10 text-indigo-400 font-semibold' 
          : 'hover:bg-slate-800/80 text-slate-400 hover:text-white'
      }`}
    >
      {active && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-500 rounded-r-full"></span>
      )}
      <span className={active ? 'text-indigo-400' : 'text-slate-500 group-hover:text-white transition-colors'}>
        {icon}
      </span>
      {label}
    </Link>
  );
}

function DashboardView() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard Overview</h2>
        <p className="text-slate-500 mt-1">Here is what's happening with your business today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Revenue" value="$84,231" trend="+20.1% from last month" type="positive" />
        <StatCard title="Active Customers" value="3,814" trend="+12.0% from last month" type="positive" />
        <StatCard title="Total Orders" value="1,204" trend="-4.1% from last month" type="negative" />
        <StatCard title="Low Stock Items" value="18" trend="Requires attention" type="neutral" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Chart Area */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm shadow-slate-200/50 border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-lg text-slate-800">Revenue Analytics</h3>
            <button className="text-sm font-medium text-indigo-500 hover:text-indigo-600">View Report</button>
          </div>
          <div className="h-72 w-full bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 border border-slate-100">
            [ Interactive Chart Engine Placeholder ]
          </div>
        </div>

        {/* Side Panel / Recent */}
        <div className="bg-white p-8 rounded-3xl shadow-sm shadow-slate-200/50 border border-slate-100 flex flex-col">
          <h3 className="font-semibold text-lg text-slate-800 mb-6">Recent Transactions</h3>
          <div className="flex-1 flex flex-col gap-5">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-500">
                  <CreditCard size={18} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-800">Invoice #INV-{1044 + i}</p>
                  <p className="text-xs text-slate-500">2 hours ago</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-700">+${(Math.random() * 500).toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-6 py-2.5 rounded-xl bg-slate-50 text-slate-600 text-sm font-semibold hover:bg-slate-100 transition-colors">
            View All
          </button>
        </div>

      </div>
    </div>
  );
}

function StatCard({ title, value, trend, type }) {
  const isPositive = type === 'positive';
  const isNegative = type === 'negative';
  
  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm shadow-slate-200/50 border border-slate-100 hover:shadow-lg hover:shadow-slate-200/50 transition-all duration-300 transform hover:-translate-y-1">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-slate-500 text-sm font-semibold tracking-wide">{title}</h3>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-4xl font-extrabold text-slate-800 tracking-tight">{value}</span>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <span className={`text-xs font-bold px-2 py-1 rounded-lg ${
          isPositive ? 'bg-emerald-100 text-emerald-700' : 
          isNegative ? 'bg-rose-100 text-rose-700' : 
          'bg-slate-100 text-slate-700'
        }`}>
          {trend}
        </span>
      </div>
    </div>
  )
}

function PlaceholderModule({ title, desc }) {
  return (
    <div className="bg-white p-12 rounded-3xl shadow-sm shadow-slate-200/50 border border-slate-100 text-center animate-in fade-in zoom-in-95 duration-300">
      <div className="w-20 h-20 mx-auto bg-indigo-50 rounded-full flex items-center justify-center text-indigo-500 mb-6">
        <LayoutDashboard size={32} />
      </div>
      <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
      <p className="text-slate-500 mt-2 max-w-md mx-auto">{desc}</p>
      <button className="mt-8 px-6 py-3 bg-indigo-500 text-white font-semibold rounded-xl hover:bg-indigo-600 transition-colors shadow-lg shadow-indigo-500/30">
        Create New Record
      </button>
    </div>
  )
}

export default App;
