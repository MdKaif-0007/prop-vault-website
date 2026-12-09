import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Calculator,
  FileText,
  IndianRupee,
  Wallet,
} from 'lucide-react';
import {
  calculateEMI,
  formatExactINR,
  formatINR,
} from '../utils/formatters';

const TOOL_TABS = [
  { id: 'emi', label: 'EMI calculator', icon: Calculator },
  { id: 'budget', label: 'Budget & eligibility', icon: Wallet },
  { id: 'area', label: 'Area converter', icon: ArrowLeftRight },
  { id: 'stamp', label: 'Stamp duty', icon: FileText },
];

const AREA_UNITS = [
  { id: 'sqft', label: 'Sq. Feet (sq.ft.)', toSqFt: 1 },
  { id: 'sqyd', label: 'Sq. Yards / Gaj', toSqFt: 9 },
  { id: 'sqm', label: 'Sq. Meters (sq.m.)', toSqFt: 10.7639 },
  { id: 'acre', label: 'Acres', toSqFt: 43560 },
  { id: 'hectare', label: 'Hectares', toSqFt: 107639 },
  { id: 'guntha', label: 'Guntha', toSqFt: 1089 },
  { id: 'bigha', label: 'Bigha (Standard)', toSqFt: 27225 },
  { id: 'cent', label: 'Cent', toSqFt: 435.6 },
];

const STAMP_STATES = {
  Karnataka: { male: 5.6, female: 5.6, joint: 5.6, reg: 1.0 },
  Maharashtra: { male: 6.0, female: 5.0, joint: 5.5, reg: 1.0 },
  Haryana: { male: 7.0, female: 5.0, joint: 6.0, reg: 0.5 },
  Telangana: { male: 5.5, female: 5.5, joint: 5.5, reg: 0.5 },
};

export default function ToolsPage() {
  const [activeTab, setActiveTab] = useState('emi');

  const [loanAmount, setLoanAmount] = useState(12500000);
  const [emiRate, setEmiRate] = useState(8.5);
  const [emiTenure, setEmiTenure] = useState(20);

  const monthlyEmi = Math.round(calculateEMI(loanAmount, emiRate, emiTenure));
  const totalPayable = monthlyEmi * emiTenure * 12;
  const totalInterest = Math.max(0, totalPayable - loanAmount);
  const principalPct = totalPayable > 0 ? Math.round((loanAmount / totalPayable) * 100) : 50;

  const [monthlyIncome, setMonthlyIncome] = useState(350000);
  const [existingEmi, setExistingEmi] = useState(25000);
  const [savingsDownPayment, setSavingsDownPayment] = useState(4000000);
  const [budgetRate, setBudgetRate] = useState(8.6);
  const [budgetTenure, setBudgetTenure] = useState(20);

  const maxAllowedEmi = Math.max(0, monthlyIncome * 0.45 - existingEmi);
  const eligibleLoan = useMemo(() => {
    if (maxAllowedEmi <= 0) return 0;
    const r = budgetRate / 12 / 100;
    const n = budgetTenure * 12;
    const factor = Math.pow(1 + r, n);
    return Math.round((maxAllowedEmi * (factor - 1)) / (r * factor));
  }, [maxAllowedEmi, budgetRate, budgetTenure]);
  const maxPropertyBudget = eligibleLoan + savingsDownPayment;

  const [areaValue, setAreaValue] = useState(1500);
  const [areaFromUnit, setAreaFromUnit] = useState('sqft');
  const baseSqFt = useMemo(() => {
    const unit = AREA_UNITS.find((u) => u.id === areaFromUnit);
    return (Number(areaValue) || 0) * (unit ? unit.toSqFt : 1);
  }, [areaValue, areaFromUnit]);

  const [stampState, setStampState] = useState('Karnataka');
  const [stampPropertyPrice, setStampPropertyPrice] = useState(18500000);
  const [buyerType, setBuyerType] = useState('female');

  const stampConfig = STAMP_STATES[stampState];
  const stampDutyPct = stampConfig[buyerType];
  const stampDutyAmt = Math.round((stampPropertyPrice * stampDutyPct) / 100);
  const regFeeAmt = Math.round((stampPropertyPrice * stampConfig.reg) / 100);
  const totalWithDuty = stampPropertyPrice + stampDutyAmt + regFeeAmt;

  return (
    <div className="bg-[#f7f7f7] pb-16">
      <section className="border-b border-[#ebebeb] bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-10">
          <span className="text-[12px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
            Financial &amp; Area Utilities
          </span>
          <h1 className="mt-2 text-[28px] font-bold leading-[1.3] text-[#222222]">
            Real estate calculators &amp; unit converter
          </h1>
          <p className="mt-2 max-w-2xl text-[14px] text-[#6a6a6a]">
            Calculate monthly EMIs, estimate loan affordability, convert Indian land units, and estimate state-wise stamp duty.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {TOOL_TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium transition ${
                    activeTab === tab.id
                      ? 'bg-[#222222] text-white'
                      : 'border border-[#ebebeb] bg-white text-[#222222] hover:border-[#222222]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto mt-8 max-w-5xl px-4 sm:px-8">
        {activeTab === 'emi' && (
          <div className="grid grid-cols-1 gap-6 rounded-[12px] border border-[#ebebeb] bg-white p-6 md:grid-cols-12">
            <div className="space-y-5 md:col-span-6">
              <h2 className="text-[20px] font-semibold text-[#222222]">
                Home &amp; commercial EMI calculator
              </h2>

              <div>
                <div className="flex justify-between text-[13px] font-medium">
                  <span className="text-[#6a6a6a]">Loan amount</span>
                  <span className="font-semibold text-[#222222] tabular-nums">{formatINR(loanAmount)}</span>
                </div>
                <input
                  type="range"
                  min={1000000}
                  max={100000000}
                  step={500000}
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(Number(e.target.value))}
                  className="mt-2 w-full accent-[#222222]"
                />
              </div>

              <div>
                <div className="flex justify-between text-[13px] font-medium">
                  <span className="text-[#6a6a6a]">Interest rate (% p.a.)</span>
                  <span className="font-semibold text-[#222222] tabular-nums">{emiRate.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min={7.0}
                  max={13.0}
                  step={0.1}
                  value={emiRate}
                  onChange={(e) => setEmiRate(Number(e.target.value))}
                  className="mt-2 w-full accent-[#222222]"
                />
              </div>

              <div>
                <div className="flex justify-between text-[13px] font-medium">
                  <span className="text-[#6a6a6a]">Loan tenure</span>
                  <span className="font-semibold text-[#222222] tabular-nums">{emiTenure} Years</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={30}
                  step={1}
                  value={emiTenure}
                  onChange={(e) => setEmiTenure(Number(e.target.value))}
                  className="mt-2 w-full accent-[#222222]"
                />
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-[12px] bg-[#222222] p-6 text-white md:col-span-6">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  Monthly EMI payable
                </span>
                <div className="mt-1 text-4xl font-bold text-white tabular-nums">
                  {formatExactINR(monthlyEmi)}
                  <span className="text-[14px] font-normal text-white/60"> / mo</span>
                </div>
              </div>

              <div className="mt-6">
                <div className="mb-1.5 flex justify-between text-[12px] font-medium tabular-nums">
                  <span className="text-white">Principal ({principalPct}%)</span>
                  <span className="text-[#ff385c]">Interest ({100 - principalPct}%)</span>
                </div>
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div className="bg-white" style={{ width: `${principalPct}%` }} />
                  <div className="bg-[#ff385c]" style={{ width: `${100 - principalPct}%` }} />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/15 pt-4 text-[13px] tabular-nums">
                <div>
                  <span className="text-white/60">Total interest</span>
                  <div className="mt-0.5 text-[16px] font-semibold text-white">
                    {formatINR(totalInterest)}
                  </div>
                </div>
                <div>
                  <span className="text-white/60">Total payment</span>
                  <div className="mt-0.5 text-[16px] font-semibold text-white">
                    {formatINR(totalPayable)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'budget' && (
          <div className="grid grid-cols-1 gap-6 rounded-[12px] border border-[#ebebeb] bg-white p-6 md:grid-cols-12">
            <div className="space-y-4 md:col-span-6">
              <h2 className="text-[20px] font-semibold text-[#222222]">
                Affordability &amp; loan eligibility
              </h2>
              <div>
                <div className="flex justify-between text-[13px] font-medium">
                  <span className="text-[#6a6a6a]">Net monthly income</span>
                  <span className="font-semibold text-[#222222] tabular-nums">{formatExactINR(monthlyIncome)}</span>
                </div>
                <input
                  type="range"
                  min={50000}
                  max={1500000}
                  step={25000}
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#222222]"
                />
              </div>

              <div>
                <div className="flex justify-between text-[13px] font-medium">
                  <span className="text-[#6a6a6a]">Existing monthly EMIs</span>
                  <span className="font-semibold text-[#222222] tabular-nums">{formatExactINR(existingEmi)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={300000}
                  step={5000}
                  value={existingEmi}
                  onChange={(e) => setExistingEmi(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#222222]"
                />
              </div>

              <div>
                <div className="flex justify-between text-[13px] font-medium">
                  <span className="text-[#6a6a6a]">Down payment savings</span>
                  <span className="font-semibold text-[#222222] tabular-nums">{formatINR(savingsDownPayment)}</span>
                </div>
                <input
                  type="range"
                  min={500000}
                  max={50000000}
                  step={500000}
                  value={savingsDownPayment}
                  onChange={(e) => setSavingsDownPayment(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#ff385c]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[12px] font-medium text-[#6a6a6a]">Interest rate (%)</label>
                  <input
                    type="number"
                    step={0.1}
                    value={budgetRate}
                    onChange={(e) => setBudgetRate(Number(e.target.value))}
                    className="mt-1 w-full rounded-[8px] border border-[#ebebeb] px-3 py-2 text-[14px] font-semibold text-[#222222]"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-medium text-[#6a6a6a]">Tenure (Yrs)</label>
                  <input
                    type="number"
                    min={5}
                    max={30}
                    value={budgetTenure}
                    onChange={(e) => setBudgetTenure(Number(e.target.value))}
                    className="mt-1 w-full rounded-[8px] border border-[#ebebeb] px-3 py-2 text-[14px] font-semibold text-[#222222]"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-[12px] bg-[#222222] p-6 text-white md:col-span-6">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#ff385c]">
                  Recommended max property budget
                </span>
                <div className="mt-1 text-4xl font-bold text-white tabular-nums">
                  {formatINR(maxPropertyBudget)}
                </div>
                <p className="mt-1 text-[12px] text-white/60">
                  Based on 45% FOIR (Fixed Obligation to Income Ratio)
                </p>
              </div>

              <div className="mt-6 space-y-3 border-t border-white/15 pt-4 text-[13px] tabular-nums">
                <div className="flex justify-between">
                  <span className="text-white/60">Max eligible loan</span>
                  <span className="font-semibold text-white">{formatINR(eligibleLoan)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Your down payment</span>
                  <span className="font-semibold text-white">{formatINR(savingsDownPayment)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Comfortable monthly EMI</span>
                  <span className="font-semibold text-white">{formatExactINR(maxAllowedEmi)}/mo</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'area' && (
          <div className="rounded-[12px] border border-[#ebebeb] bg-white p-6">
            <h2 className="text-[20px] font-semibold text-[#222222]">
              Indian real estate area converter
            </h2>
            <p className="mt-1 text-[13px] text-[#6a6a6a]">
              Convert between Sq. Feet, Gaj (Sq. Yards), Acres, Guntha, Bigha, and Cent
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[12px] font-medium text-[#6a6a6a]">Area value</label>
                <input
                  type="number"
                  min={0}
                  value={areaValue}
                  onChange={(e) => setAreaValue(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] px-4 py-3 text-[18px] font-semibold text-[#222222] tabular-nums focus:border-[#222222] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6a6a6a]">From unit</label>
                <select
                  value={areaFromUnit}
                  onChange={(e) => setAreaFromUnit(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] bg-[#f7f7f7] px-4 py-3 text-[14px] font-medium text-[#222222] focus:border-[#222222] focus:outline-none"
                >
                  {AREA_UNITS.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {AREA_UNITS.map((unit) => {
                const converted = baseSqFt / unit.toSqFt;
                return (
                  <div
                    key={unit.id}
                    className={`rounded-[12px] border p-3.5 ${
                      unit.id === areaFromUnit
                        ? 'border-[#222222] bg-[#f7f7f7]'
                        : 'border-[#ebebeb] bg-white'
                    }`}
                  >
                    <div className="text-[11px] font-medium text-[#6a6a6a]">{unit.label}</div>
                    <div className="mt-1 text-[18px] font-semibold text-[#222222] tabular-nums">
                      {converted >= 100
                        ? converted.toLocaleString('en-IN', { maximumFractionDigits: 1 })
                        : converted.toLocaleString('en-IN', { maximumFractionDigits: 4 })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'stamp' && (
          <div className="grid grid-cols-1 gap-6 rounded-[12px] border border-[#ebebeb] bg-white p-6 md:grid-cols-12">
            <div className="space-y-4 md:col-span-6">
              <h2 className="text-[20px] font-semibold text-[#222222]">
                State stamp duty &amp; registration
              </h2>

              <div>
                <label className="block text-[12px] font-medium text-[#6a6a6a]">State</label>
                <select
                  value={stampState}
                  onChange={(e) => setStampState(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] bg-[#f7f7f7] px-3 py-2.5 text-[14px] font-medium text-[#222222]"
                >
                  {Object.keys(STAMP_STATES).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between text-[13px] font-medium">
                  <span className="text-[#6a6a6a]">Agreement property value</span>
                  <span className="font-semibold text-[#222222] tabular-nums">{formatINR(stampPropertyPrice)}</span>
                </div>
                <input
                  type="range"
                  min={2500000}
                  max={150000000}
                  step={500000}
                  value={stampPropertyPrice}
                  onChange={(e) => setStampPropertyPrice(Number(e.target.value))}
                  className="mt-2 w-full accent-[#222222]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#6a6a6a]">Buyer ownership</label>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {[
                    { id: 'female', label: 'Female' },
                    { id: 'joint', label: 'Joint' },
                    { id: 'male', label: 'Male / Corp' },
                  ].map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBuyerType(b.id)}
                      className={`rounded-[8px] border py-2 text-[12px] font-medium transition ${
                        buyerType === b.id
                          ? 'border-[#222222] bg-[#222222] text-white'
                          : 'border-[#ebebeb] bg-white text-[#222222]'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-[12px] bg-[#222222] p-6 text-white md:col-span-6">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  <IndianRupee className="h-3.5 w-3.5 text-[#ff385c]" />
                  Total government charges ({stampState})
                </span>
                <div className="mt-1 text-3xl font-bold text-white tabular-nums">
                  {formatExactINR(stampDutyAmt + regFeeAmt)}
                </div>
              </div>

              <div className="mt-6 space-y-3 border-t border-white/15 pt-4 text-[13px] tabular-nums">
                <div className="flex justify-between">
                  <span className="text-white/60">Stamp duty ({stampDutyPct}%)</span>
                  <span className="font-semibold text-white">{formatExactINR(stampDutyAmt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Registration fee ({stampConfig.reg}%)</span>
                  <span className="font-semibold text-white">{formatExactINR(regFeeAmt)}</span>
                </div>
                <div className="flex justify-between border-t border-white/15 pt-3 text-[14px]">
                  <span className="font-medium text-white/80">Total landed cost</span>
                  <span className="font-semibold text-[#ff385c]">{formatINR(totalWithDuty)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
