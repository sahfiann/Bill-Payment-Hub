import React, { useState, useEffect } from "react";
import {
  Home as HomeIcon, Receipt, GraduationCap, Clock, Zap, Droplets,
  Wifi, Phone, MoreHorizontal, Eye, EyeOff, Building2, QrCode,
  UserRound, CheckCircle, Sun, Moon, BellRing, X, ChevronRight
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Drawer } from "vaul";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

type Tab = "home" | "tagihan" | "spp" | "riwayat";

type Transaction = {
  id: string;
  type: string;
  name: string;
  date: string;
  detail: string;
  amount: number;
};

const DUMMY_SPP = [
  { id: 1, title: "SPP Sem 1 2024", amount: 2500000, status: "Lunas" },
  { id: 2, title: "SPP Sem 2 2024", amount: 2500000, status: "Lunas" },
  { id: 3, title: "Dana Pengembangan Sem 1", amount: 500000, status: "Lunas" },
  { id: 4, title: "SPP Sem 1 2025", amount: 2750000, status: "Belum Lunas" },
  { id: 5, title: "Dana Kegiatan Sem 1 2025", amount: 350000, status: "Belum Lunas" },
  { id: 6, title: "SPP Sem 2 2025", amount: 2750000, status: "Belum Lunas" },
];

const INITIAL_HISTORY: Transaction[] = [
  { id: "TXN12345678", type: "PLN", name: "PLN Prabayar", date: "01 Jun 2025", detail: "245 kWh", amount: 100000 },
  { id: "TXN87654321", type: "Pulsa", name: "Pulsa Telkomsel", date: "28 Mei 2025", detail: "08123456789", amount: 50000 },
  { id: "TXN11223344", type: "SPP", name: "SPP Semester 1", date: "15 Mei 2025", detail: "2021001234", amount: 2750000 },
];

export default function Home({ isDark, toggleTheme }: { isDark: boolean; toggleTheme: () => void }) {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [showBalance, setShowBalance] = useState(true);
  const [history, setHistory] = useState<Transaction[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const saved = localStorage.getItem("bayarkita_history");
    if (saved) {
      setHistory(JSON.parse(saved));
    } else {
      setHistory(INITIAL_HISTORY);
      localStorage.setItem("bayarkita_history", JSON.stringify(INITIAL_HISTORY));
    }
  }, []);

  const saveTransaction = (txn: Transaction) => {
    const newHistory = [txn, ...history];
    setHistory(newHistory);
    localStorage.setItem("bayarkita_history", JSON.stringify(newHistory));
    toast({ title: "Pembayaran berhasil!", description: "Transaksi telah tersimpan di riwayat." });
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("bayarkita_history");
    toast({ title: "Riwayat dihapus", description: "Semua riwayat transaksi telah dihapus." });
  };

  return (
    <div className="max-w-md mx-auto min-h-[100dvh] bg-gray-50 dark:bg-gray-900 shadow-xl overflow-x-hidden relative flex flex-col transition-colors duration-300">
      <div className="flex-1 pb-[80px]">
        {activeTab === "home" && (
          <BerandaTab
            setActiveTab={setActiveTab}
            showBalance={showBalance}
            setShowBalance={setShowBalance}
            isDark={isDark}
            toggleTheme={toggleTheme}
          />
        )}
        {activeTab === "tagihan" && (
          <TagihanTab saveTransaction={saveTransaction} setActiveTab={setActiveTab} />
        )}
        {activeTab === "spp" && (
          <SppTab saveTransaction={saveTransaction} setActiveTab={setActiveTab} />
        )}
        {activeTab === "riwayat" && (
          <RiwayatTab history={history} clearHistory={clearHistory} />
        )}
      </div>

      {/* Bottom Nav */}
      <div className="fixed bottom-0 w-full max-w-md bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 px-6 py-2 flex justify-between items-center z-40 min-h-[60px] transition-colors duration-300">
        <NavButton icon={HomeIcon} label="Beranda" active={activeTab === "home"} onClick={() => setActiveTab("home")} />
        <NavButton icon={Receipt} label="Tagihan" active={activeTab === "tagihan"} onClick={() => setActiveTab("tagihan")} />
        <NavButton icon={GraduationCap} label="SPP" active={activeTab === "spp"} onClick={() => setActiveTab("spp")} />
        <NavButton icon={Clock} label="Riwayat" active={activeTab === "riwayat"} onClick={() => setActiveTab("riwayat")} />
      </div>
    </div>
  );
}

function NavButton({ icon: Icon, label, active, onClick }: { icon: any; label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center justify-center gap-1 w-16 min-h-[44px]" data-testid={`nav-${label.toLowerCase()}`}>
      <Icon className={`w-6 h-6 ${active ? "text-teal-600" : "text-gray-400 dark:text-gray-500"}`} />
      <span className={`text-[10px] font-medium ${active ? "text-teal-600" : "text-gray-400 dark:text-gray-500"}`}>{label}</span>
    </button>
  );
}

const UNPAID_SPP = DUMMY_SPP.filter(i => i.status === "Belum Lunas");
const UNPAID_TOTAL = UNPAID_SPP.reduce((s, i) => s + i.amount, 0);

function SppReminderBanner({ onGoToSpp }: { onGoToSpp: () => void }) {
  const [dismissed, setDismissed] = useState(() =>
    sessionStorage.getItem("bayarkita_spp_banner_dismissed") === "true"
  );

  const [visible, setVisible] = useState(!dismissed);

  const handleDismiss = () => {
    setVisible(false);
    setTimeout(() => {
      setDismissed(true);
      sessionStorage.setItem("bayarkita_spp_banner_dismissed", "true");
    }, 300);
  };

  if (dismissed) return null;

  return (
    <div
      className={`mx-6 mt-4 transition-all duration-300 ${visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"}`}
      data-testid="banner-spp-reminder"
    >
      <div className="bg-amber-50 dark:bg-amber-900/25 border border-amber-200 dark:border-amber-700/60 rounded-2xl p-4 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-24 h-24 bg-amber-100 dark:bg-amber-700/20 rounded-full -translate-y-1/2 translate-x-1/2 blur-xl pointer-events-none" />

        <button
          onClick={handleDismiss}
          className="absolute top-3 right-3 w-6 h-6 flex items-center justify-center rounded-full bg-amber-100 dark:bg-amber-800/50 text-amber-500 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-700/60 transition-colors"
          data-testid="button-dismiss-banner"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-start gap-3 pr-6">
          <div className="w-9 h-9 rounded-full bg-amber-100 dark:bg-amber-800/50 flex items-center justify-center shrink-0 mt-0.5">
            <BellRing className="w-4 h-4 text-amber-500 dark:text-amber-300" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-amber-800 dark:text-amber-200 leading-tight">
              {UNPAID_SPP.length} tagihan SPP belum dibayar
            </p>
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">
              Total: <span className="font-bold">Rp {UNPAID_TOTAL.toLocaleString("id-ID")}</span> — jangan sampai terlambat!
            </p>
            <button
              onClick={onGoToSpp}
              className="mt-2.5 flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-100 transition-colors"
              data-testid="button-banner-bayar-spp"
            >
              Bayar Sekarang <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function BerandaTab({ setActiveTab, showBalance, setShowBalance, isDark, toggleTheme }: any) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="sticky top-0 z-30 bg-gray-50/90 dark:bg-gray-900/90 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Selamat Pagi, 👋</p>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">Budi Santoso</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            data-testid="toggle-theme"
          >
            {isDark
              ? <Sun className="w-4 h-4 text-amber-400" />
              : <Moon className="w-4 h-4 text-gray-500" />
            }
          </button>
          <Avatar className="w-10 h-10 border-2 border-white dark:border-gray-700 shadow-sm">
            <AvatarFallback className="bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300 font-bold">BS</AvatarFallback>
          </Avatar>
        </div>
      </div>

      <SppReminderBanner onGoToSpp={() => setActiveTab("spp")} />

      <div className="px-6 space-y-6 mt-4">
        {/* Saldo Card */}
        <div className="bg-gradient-to-r from-teal-500 to-teal-700 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden">
          <div className="absolute -right-10 -top-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          <div className="relative z-10">
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm text-teal-50 font-medium">Saldo Simulasi</span>
              <button
                onClick={() => setShowBalance(!showBalance)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors"
                data-testid="toggle-balance"
              >
                {showBalance
                  ? <EyeOff className="w-4 h-4 text-teal-100" />
                  : <Eye className="w-4 h-4 text-teal-100" />
                }
              </button>
            </div>
            <h2 className="text-3xl font-bold tracking-tight mb-1">
              {showBalance ? "Rp 5.000.000" : "Rp •••••••"}
            </h2>
            <p className="text-xs text-teal-100">Saldo tersedia</p>
          </div>
        </div>

        {/* Menu Cepat */}
        <div>
          <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 px-1">Menu Cepat</h3>
          <div className="grid grid-cols-3 gap-y-6 gap-x-4">
            <MenuIcon icon={Zap} label="PLN" onClick={() => setActiveTab("tagihan")} />
            <MenuIcon icon={Droplets} label="PDAM" onClick={() => setActiveTab("tagihan")} />
            <MenuIcon icon={Wifi} label="Internet" onClick={() => setActiveTab("tagihan")} />
            <MenuIcon icon={GraduationCap} label="SPP" onClick={() => setActiveTab("spp")} />
            <MenuIcon icon={Phone} label="Pulsa" onClick={() => setActiveTab("tagihan")} />
            <MenuIcon icon={MoreHorizontal} label="Lainnya" onClick={() => {}} />
          </div>
        </div>

        {/* Promo Menarik */}
        <div className="pb-2">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 px-1">Promo Menarik</h3>
          <ScrollArea className="w-full pb-4">
            <div className="flex gap-4 w-max px-1">
              <PromoCard bg="from-emerald-400 to-teal-500" title="Cashback 10% PLN" />
              <PromoCard bg="from-cyan-400 to-blue-500" title="Gratis Biaya Admin" />
              <PromoCard bg="from-fuchsia-400 to-pink-500" title="Bonus Pulsa 5%" />
            </div>
            <ScrollBar orientation="horizontal" className="invisible" />
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}

function MenuIcon({ icon: Icon, label, onClick }: { icon: any; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-2 min-h-[44px]" data-testid={`menu-${label.toLowerCase()}`}>
      <div className="w-14 h-14 bg-white dark:bg-gray-800 rounded-full shadow-sm flex items-center justify-center text-teal-600 hover:bg-teal-50 dark:hover:bg-gray-700 transition-colors border border-gray-100 dark:border-gray-700">
        <Icon className="w-6 h-6" />
      </div>
      <span className="text-xs text-gray-600 dark:text-gray-300 font-medium">{label}</span>
    </button>
  );
}

function PromoCard({ bg, title }: { bg: string; title: string }) {
  return (
    <div className={`w-[200px] h-28 rounded-xl bg-gradient-to-br ${bg} p-4 flex flex-col justify-end shadow-sm`}>
      <span className="text-white font-bold text-sm leading-tight w-2/3">{title}</span>
    </div>
  );
}

function TagihanTab({ saveTransaction, setActiveTab }: any) {
  const [activeCategory, setActiveCategory] = useState("Pulsa");
  const categories = ["Pulsa", "PLN", "PDAM", "Internet"];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 flex flex-col min-h-[100dvh]">
      <div className="bg-white dark:bg-gray-800 px-6 pt-8 pb-4 shadow-sm z-10 sticky top-0 transition-colors duration-300">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Tagihan & Isi Ulang</h1>
        <ScrollArea className="w-full">
          <div className="flex gap-2 pb-1 w-max">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors min-h-[36px] ${
                  activeCategory === cat
                    ? "bg-teal-500 text-white shadow-sm"
                    : "bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <ScrollBar orientation="horizontal" className="hidden" />
        </ScrollArea>
      </div>

      <div className="flex-1 p-6">
        {activeCategory === "Pulsa"
          ? <PulsaView saveTransaction={saveTransaction} setActiveTab={setActiveTab} />
          : <UtilityView category={activeCategory} saveTransaction={saveTransaction} setActiveTab={setActiveTab} />
        }
      </div>
    </div>
  );
}

function PulsaView({ saveTransaction, setActiveTab }: any) {
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState<number | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const nominals = [10000, 20000, 25000, 50000, 75000, 100000];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Nomor HP</label>
        <div className="relative">
          <Phone className="absolute left-3 top-3 h-5 w-5 text-gray-400 dark:text-gray-500" />
          <Input
            type="tel"
            placeholder="0812xxxx"
            className="pl-10 h-12 bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            data-testid="input-phone"
          />
        </div>
      </div>

      <div className="space-y-3 mt-4">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Provider</label>
        <div className="grid grid-cols-2 gap-3">
          {["Telkomsel", "Indosat", "XL", "Tri"].map(prov => (
            <div
              key={prov}
              className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-xl p-3 flex items-center justify-center text-sm font-bold text-gray-700 dark:text-gray-200"
            >
              {prov}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3 mt-4">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Pilih Nominal</label>
        <div className="grid grid-cols-3 gap-3">
          {nominals.map(nom => (
            <button
              key={nom}
              onClick={() => setAmount(nom)}
              className={`h-14 rounded-xl border flex items-center justify-center font-bold text-sm transition-all ${
                amount === nom
                  ? "border-teal-500 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 shadow-sm"
                  : "border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200"
              }`}
              data-testid={`nominal-${nom}`}
            >
              {nom / 1000}K
            </button>
          ))}
        </div>
      </div>

      <Button
        className="w-full h-12 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold mt-4"
        disabled={!phone || !amount}
        onClick={() => setIsDrawerOpen(true)}
        data-testid="button-beli-pulsa"
      >
        Beli Pulsa
      </Button>

      <PaymentDrawer
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        total={amount || 0}
        serviceName="Pulsa"
        detail={phone}
        onSuccess={(txn: Transaction) => {
          saveTransaction(txn);
          setIsDrawerOpen(false);
          setActiveTab("riwayat");
        }}
      />
    </div>
  );
}

function UtilityView({ category, saveTransaction, setActiveTab }: any) {
  const [customerId, setCustomerId] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [billData, setBillData] = useState<any>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleCheck = () => {
    if (!customerId) return;
    setIsChecking(true);
    setBillData(null);
    setTimeout(() => {
      setIsChecking(false);
      setBillData({
        name: "BUDI SANTOSO",
        period: "Juni 2025",
        usage: category === "PLN" ? "245 kWh" : category === "PDAM" ? "12 m³" : "100 Mbps",
        total: 320500,
      });
    }, 1200);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Nomor Pelanggan</label>
        <Input
          placeholder="Contoh: 123456789"
          className="h-12 bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
          data-testid="input-customer-id"
        />
      </div>

      <Button
        className="w-full h-12 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold"
        disabled={!customerId || isChecking}
        onClick={handleCheck}
        data-testid="button-cek-tagihan"
      >
        Cek Tagihan
      </Button>

      {isChecking && (
        <div className="mt-8 space-y-4">
          <Skeleton className="h-4 w-1/3 rounded" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      )}

      {!isChecking && billData && (
        <div className="mt-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-5 animate-in fade-in slide-in-from-bottom-4">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4 border-b dark:border-gray-700 pb-3">Detail Tagihan</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Nama</span>
              <span className="font-semibold text-gray-900 dark:text-white">{billData.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Periode</span>
              <span className="font-semibold text-gray-900 dark:text-white">{billData.period}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Pemakaian</span>
              <span className="font-semibold text-gray-900 dark:text-white">{billData.usage}</span>
            </div>
            <div className="flex justify-between pt-3 border-t dark:border-gray-700">
              <span className="text-gray-900 dark:text-white font-bold">Total Tagihan</span>
              <span className="font-bold text-teal-600 text-lg">Rp {billData.total.toLocaleString("id-ID")}</span>
            </div>
          </div>
          <Button
            className="w-full h-12 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold mt-6"
            onClick={() => setIsDrawerOpen(true)}
            data-testid="button-lanjut-bayar"
          >
            Lanjut Bayar
          </Button>
        </div>
      )}

      <PaymentDrawer
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        total={billData?.total || 0}
        serviceName={category}
        detail={customerId}
        onSuccess={(txn: Transaction) => {
          saveTransaction(txn);
          setIsDrawerOpen(false);
          setActiveTab("riwayat");
          setBillData(null);
          setCustomerId("");
        }}
      />
    </div>
  );
}

function SppTab({ saveTransaction, setActiveTab }: any) {
  const [nim, setNim] = useState("");
  const [isSearched, setIsSearched] = useState(false);
  const [items, setItems] = useState(DUMMY_SPP);
  const [checkedItems, setCheckedItems] = useState<number[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleSearch = () => {
    if (nim.length >= 8) setIsSearched(true);
  };

  const handleCheck = (id: number, checked: boolean) => {
    if (checked) {
      setCheckedItems([...checkedItems, id]);
    } else {
      setCheckedItems(checkedItems.filter(i => i !== id));
    }
  };

  const total = checkedItems.reduce((acc, id) => {
    const item = items.find(i => i.id === id);
    return acc + (item ? item.amount : 0);
  }, 0);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 flex flex-col min-h-[100dvh]">
      <div className="bg-white dark:bg-gray-800 px-6 pt-8 pb-6 shadow-sm z-10 sticky top-0 transition-colors duration-300">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Biaya Kuliah (SPP)</h1>
        <div className="flex gap-2">
          <Input
            placeholder="NIM Mahasiswa"
            className="h-12 bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400 flex-1"
            value={nim}
            onChange={(e) => setNim(e.target.value)}
            data-testid="input-nim"
          />
          <Button
            className="h-12 px-6 bg-teal-600 hover:bg-teal-700"
            onClick={handleSearch}
            disabled={!nim}
            data-testid="button-cari-spp"
          >
            Cari
          </Button>
        </div>
      </div>

      {isSearched && (
        <div className="flex-1 p-6 space-y-4 pb-28">
          <div className="bg-teal-50 dark:bg-teal-900/30 p-4 rounded-xl mb-2">
            <p className="text-xs text-teal-600 dark:text-teal-400 font-medium uppercase tracking-wider mb-1">Mahasiswa</p>
            <p className="font-bold text-gray-900 dark:text-white text-lg">BUDI SANTOSO</p>
            <p className="text-sm text-gray-600 dark:text-gray-300">Teknik Informatika • {nim}</p>
          </div>

          {items.map(item => {
            const isLunas = item.status === "Lunas";
            return (
              <div
                key={item.id}
                className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-start gap-4"
                data-testid={`card-spp-${item.id}`}
              >
                <Checkbox
                  className="mt-1 border-gray-300 dark:border-gray-500 data-[state=checked]:bg-teal-600 data-[state=checked]:border-teal-600 rounded-sm"
                  checked={isLunas ? true : checkedItems.includes(item.id)}
                  disabled={isLunas}
                  onCheckedChange={(c) => handleCheck(item.id, c as boolean)}
                  data-testid={`checkbox-spp-${item.id}`}
                />
                <div className="flex-1">
                  <p className={`font-semibold text-sm ${isLunas ? "text-gray-400 dark:text-gray-500" : "text-gray-900 dark:text-white"}`}>
                    {item.title}
                  </p>
                  <p className="font-bold mt-1 text-gray-900 dark:text-white">
                    Rp {item.amount.toLocaleString("id-ID")}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={isLunas
                    ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-700"
                    : "bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-700"
                  }
                >
                  {item.status}
                </Badge>
              </div>
            );
          })}
        </div>
      )}

      {isSearched && (
        <div className="fixed bottom-[60px] w-full max-w-md bg-white dark:bg-gray-800 border-t dark:border-gray-700 p-4 flex items-center justify-between z-30 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] transition-colors duration-300">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Total Pembayaran</p>
            <p className="text-lg font-bold text-teal-600 dark:text-teal-400">Rp {total.toLocaleString("id-ID")}</p>
          </div>
          <Button
            className="h-11 px-6 bg-teal-600 hover:bg-teal-700 rounded-xl font-bold"
            disabled={total === 0}
            onClick={() => setIsDrawerOpen(true)}
            data-testid="button-pilih-metode-spp"
          >
            Pilih Metode
          </Button>
        </div>
      )}

      <PaymentDrawer
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        total={total}
        serviceName="SPP"
        detail={nim}
        onSuccess={(txn: Transaction) => {
          saveTransaction(txn);
          setIsDrawerOpen(false);
          setActiveTab("riwayat");
          setItems(items.map(i => checkedItems.includes(i.id) ? { ...i, status: "Lunas" } : i));
          setCheckedItems([]);
        }}
      />
    </div>
  );
}

function RiwayatTab({ history, clearHistory }: { history: Transaction[]; clearHistory: () => void }) {
  const getIcon = (type: string) => {
    switch (type) {
      case "PLN": return <Zap className="w-5 h-5 text-amber-500" />;
      case "Pulsa": return <Phone className="w-5 h-5 text-blue-500" />;
      case "SPP": return <GraduationCap className="w-5 h-5 text-teal-500" />;
      case "PDAM": return <Droplets className="w-5 h-5 text-cyan-500" />;
      case "Internet": return <Wifi className="w-5 h-5 text-indigo-500" />;
      default: return <Receipt className="w-5 h-5 text-gray-500" />;
    }
  };

  const getBg = (type: string) => {
    switch (type) {
      case "PLN": return "bg-amber-100 dark:bg-amber-900/40";
      case "Pulsa": return "bg-blue-100 dark:bg-blue-900/40";
      case "SPP": return "bg-teal-100 dark:bg-teal-900/40";
      case "PDAM": return "bg-cyan-100 dark:bg-cyan-900/40";
      case "Internet": return "bg-indigo-100 dark:bg-indigo-900/40";
      default: return "bg-gray-100 dark:bg-gray-700";
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 min-h-[100dvh]">
      <div className="bg-white dark:bg-gray-800 px-6 pt-8 pb-4 shadow-sm z-10 sticky top-0 flex justify-between items-center transition-colors duration-300">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Riwayat Transaksi</h1>
        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="text-sm font-medium text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 transition-colors"
            data-testid="button-hapus-semua"
          >
            Hapus Semua
          </button>
        )}
      </div>

      <div className="p-6 space-y-4">
        {history.length === 0 ? (
          <div className="text-center py-20">
            <Clock className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400 font-medium">Belum ada transaksi</p>
          </div>
        ) : (
          history.map(txn => (
            <div
              key={txn.id}
              className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-4"
              data-testid={`card-txn-${txn.id}`}
            >
              <div className={`w-12 h-12 rounded-full ${getBg(txn.type)} flex items-center justify-center shrink-0`}>
                {getIcon(txn.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900 dark:text-white text-sm truncate">{txn.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-gray-500 dark:text-gray-400">{txn.date}</span>
                  <span className="w-1 h-1 bg-gray-300 dark:bg-gray-600 rounded-full"></span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 truncate">{txn.detail}</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="font-bold text-gray-900 dark:text-white text-sm">Rp {txn.amount.toLocaleString("id-ID")}</p>
                <Badge
                  variant="outline"
                  className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-700 mt-1 px-1.5 text-[10px] leading-tight h-5"
                >
                  Berhasil
                </Badge>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function PaymentDrawer({ open, onOpenChange, total, serviceName, detail, onSuccess }: any) {
  const [method, setMethod] = useState<string | null>(null);
  const [bank, setBank] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [txnId, setTxnId] = useState("");
  const [timeLeft, setTimeLeft] = useState(300);
  const [vaNumber] = useState(() => "827" + Math.floor(Math.random() * 1000000000000).toString().padStart(12, "0"));
  const [payCode] = useState(() => String(Math.floor(10000000 + Math.random() * 90000000)));

  useEffect(() => {
    let timer: any;
    if (method === "qris" && timeLeft > 0 && !isProcessing && !isSuccess) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [method, timeLeft, isProcessing, isSuccess]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handlePay = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      setTxnId("TXN" + Math.floor(10000000 + Math.random() * 90000000));
    }, 1500);
  };

  const handleDone = () => {
    setIsSuccess(false);
    setMethod(null);
    setBank(null);
    const dateStr = new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
    onSuccess({
      id: txnId,
      type: serviceName,
      name: `${serviceName} Payment`,
      date: dateStr,
      detail: detail,
      amount: total,
    });
  };

  const handleOpenChange = (val: boolean) => {
    if (!val) {
      setMethod(null);
      setBank(null);
      setIsProcessing(false);
      setIsSuccess(false);
      setTimeLeft(300);
    }
    onOpenChange(val);
  };

  return (
    <Drawer.Root open={open} onOpenChange={handleOpenChange} shouldScaleBackground>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-50" />
        <Drawer.Content className="bg-white dark:bg-gray-800 flex flex-col rounded-t-[24px] mt-24 fixed bottom-0 left-0 right-0 max-w-md mx-auto z-50 h-[85vh] outline-none transition-colors duration-300">

          {/* Processing overlay */}
          {isProcessing && (
            <div className="absolute inset-0 bg-white/90 dark:bg-gray-800/90 z-50 rounded-t-[24px] flex flex-col items-center justify-center animate-in fade-in">
              <div className="w-12 h-12 border-4 border-teal-200 dark:border-teal-800 border-t-teal-600 rounded-full animate-spin mb-4"></div>
              <p className="font-semibold text-gray-900 dark:text-white">Memproses pembayaran...</p>
            </div>
          )}

          {/* Success screen */}
          {isSuccess && (
            <div className="absolute inset-0 bg-white dark:bg-gray-800 z-50 rounded-t-[24px] flex flex-col items-center p-8 animate-in zoom-in-95 duration-300 overflow-y-auto">
              <CheckCircle className="w-16 h-16 text-teal-500 mb-6 shrink-0" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Pembayaran Berhasil!</h2>
              <Badge className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 mb-8 border-none">
                Tersimpan ke Riwayat
              </Badge>

              <div className="w-full bg-gray-50 dark:bg-gray-700 rounded-xl p-5 space-y-4 mb-8">
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400 text-sm">ID Transaksi</span>
                  <span className="font-bold text-gray-900 dark:text-white text-sm">{txnId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400 text-sm">Layanan</span>
                  <span className="font-bold text-gray-900 dark:text-white text-sm">{serviceName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400 text-sm">Metode</span>
                  <span className="font-bold text-gray-900 dark:text-white text-sm">
                    {method === "va" ? `Virtual Account ${bank}` : method === "qris" ? "QRIS" : "Loket/Kasir"}
                  </span>
                </div>
                <div className="border-t border-dashed border-gray-300 dark:border-gray-500 pt-4 mt-2 flex justify-between items-center">
                  <span className="font-bold text-gray-900 dark:text-white">Total Dibayar</span>
                  <span className="text-xl font-bold text-teal-600 dark:text-teal-400">Rp {total.toLocaleString("id-ID")}</span>
                </div>
              </div>

              <div className="w-full space-y-3 mt-auto">
                <Button
                  variant="outline"
                  className="w-full h-12 rounded-xl font-bold border-gray-200 dark:border-gray-600 dark:text-white dark:hover:bg-gray-700"
                  onClick={() => window.print()}
                  data-testid="button-cetak-struk"
                >
                  Cetak Struk / PDF
                </Button>
                <Button
                  className="w-full h-12 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold"
                  onClick={handleDone}
                  data-testid="button-selesai"
                >
                  Selesai
                </Button>
              </div>
            </div>
          )}

          {/* Payment method selector */}
          {!isProcessing && !isSuccess && (
            <>
              <div className="p-4 bg-white dark:bg-gray-800 rounded-t-[24px] flex-shrink-0">
                <div className="mx-auto w-12 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600 mb-4" />
                <Drawer.Title className="text-lg font-bold text-gray-900 dark:text-white text-center">
                  Pilih Metode Pembayaran
                </Drawer.Title>
              </div>

              <div className="p-6 overflow-y-auto flex-1 pb-32 space-y-4">
                {/* Virtual Account */}
                <div
                  className={`border rounded-xl p-4 cursor-pointer transition-all ${
                    method === "va"
                      ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20"
                      : "border-gray-200 dark:border-gray-600"
                  }`}
                  onClick={() => setMethod("va")}
                  data-testid="method-va"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white text-sm">Transfer antar bank</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Virtual Account</p>
                    </div>
                  </div>
                  {method === "va" && (
                    <div className="mt-4 pt-4 border-t border-teal-100 dark:border-teal-800 animate-in slide-in-from-top-2">
                      <div className="flex gap-2 mb-4">
                        {["BCA", "BNI", "Mandiri"].map(b => (
                          <button
                            key={b}
                            onClick={(e) => { e.stopPropagation(); setBank(b); }}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg border ${
                              bank === b
                                ? "bg-teal-600 text-white border-teal-600"
                                : "bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600"
                            }`}
                            data-testid={`bank-${b}`}
                          >
                            {b}
                          </button>
                        ))}
                      </div>
                      {bank && (
                        <div className="bg-white dark:bg-gray-700 p-3 rounded-lg border border-teal-100 dark:border-teal-800">
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Nomor Virtual Account</p>
                          <p className="font-mono font-bold text-lg text-gray-900 dark:text-white tracking-wider mb-3">{vaNumber}</p>
                          <ol className="text-xs text-gray-600 dark:text-gray-300 space-y-1 pl-4 list-decimal">
                            <li>Buka aplikasi m-banking Anda</li>
                            <li>Pilih menu Transfer → Virtual Account</li>
                            <li>Masukkan nomor VA di atas</li>
                            <li>Konfirmasi dan bayar</li>
                          </ol>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* QRIS */}
                <div
                  className={`border rounded-xl p-4 cursor-pointer transition-all ${
                    method === "qris"
                      ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20"
                      : "border-gray-200 dark:border-gray-600"
                  }`}
                  onClick={() => setMethod("qris")}
                  data-testid="method-qris"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                      <QrCode className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white text-sm">Scan QR Code</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">QRIS / E-Wallet</p>
                    </div>
                  </div>
                  {method === "qris" && (
                    <div className="mt-4 pt-4 border-t border-teal-100 dark:border-teal-800 flex flex-col items-center animate-in slide-in-from-top-2">
                      <div className="w-48 h-48 border-2 border-teal-500 rounded-xl flex items-center justify-center bg-white dark:bg-gray-700 p-2 mb-3">
                        <div className="w-full h-full border-4 border-dashed border-gray-200 dark:border-gray-500 flex items-center justify-center">
                          <span className="font-bold text-gray-400 dark:text-gray-400">QR CODE</span>
                        </div>
                      </div>
                      <p className={`text-sm font-bold ${timeLeft < 60 ? "text-red-500" : "text-teal-600 dark:text-teal-400"}`}>
                        {formatTime(timeLeft)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Selesaikan sebelum waktu habis</p>
                    </div>
                  )}
                </div>

                {/* Teller */}
                <div
                  className={`border rounded-xl p-4 cursor-pointer transition-all ${
                    method === "teller"
                      ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20"
                      : "border-gray-200 dark:border-gray-600"
                  }`}
                  onClick={() => setMethod("teller")}
                  data-testid="method-teller"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                      <UserRound className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white text-sm">Bayar di Loket</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Teller / Kasir Kampus</p>
                    </div>
                  </div>
                  {method === "teller" && (
                    <div className="mt-4 pt-4 border-t border-teal-100 dark:border-teal-800 animate-in slide-in-from-top-2">
                      <div className="bg-white dark:bg-gray-700 p-4 rounded-lg border border-teal-100 dark:border-teal-800 text-center mb-4">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Kode Pembayaran</p>
                        <p className="font-mono font-bold text-2xl text-teal-700 dark:text-teal-300 tracking-widest">{payCode}</p>
                      </div>
                      <p className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-2">Lokasi Pembayaran:</p>
                      <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-2">
                        <li className="flex items-start gap-2">
                          <span className="text-teal-500 font-bold">•</span>
                          Loket Utama: Gedung Rektorat Lt. 1 (08.00–15.00)
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-teal-500 font-bold">•</span>
                          Loket Fakultas: Gedung Dekanat Lt. GF (08.00–14.00)
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-teal-500 font-bold">•</span>
                          Kas Bank BNI: Depan Gedung A (09.00–15.00)
                        </li>
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* Fixed pay button */}
              <div className="fixed bottom-0 left-0 right-0 p-4 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 max-w-md mx-auto transition-colors duration-300">
                <Button
                  className="w-full h-12 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold"
                  disabled={!method || (method === "va" && !bank)}
                  onClick={handlePay}
                  data-testid="button-bayar-sekarang"
                >
                  Bayar Rp {total.toLocaleString("id-ID")}
                </Button>
              </div>
            </>
          )}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
