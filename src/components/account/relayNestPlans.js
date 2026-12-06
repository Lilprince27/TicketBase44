export const RELAY_NEST_PLANS = [
  { key: "2_weeks", label: "2 Weeks", blurb: "Short access for a single trip" },
  { key: "1_month", label: "1 Month", blurb: "Full access for one month" },
  { key: "3_months", label: "3 Months", blurb: "Three months of full access" },
  { key: "pro_6months", label: "Pro — 6 Months", blurb: "Pro access for six months" },
  { key: "lifetime", label: "Lifetime", blurb: "One payment, never expires" },
];

export const planLabel = (key) =>
  RELAY_NEST_PLANS.find((plan) => plan.key === key)?.label || "Your";