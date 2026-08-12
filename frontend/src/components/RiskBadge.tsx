import React from "react";

const styles: Record<string, string> = {
  healthy: "bg-emerald-100 text-emerald-700",
  low: "bg-yellow-100 text-yellow-700",
  medium: "bg-orange-100 text-orange-700",
  high: "bg-red-100 text-red-700"
};

const labels: Record<string, string> = {
  healthy: "🟢 Healthy",
  low: "🟡 Low Risk",
  medium: "🟠 Medium Risk",
  high: "🔴 High Risk"
};

const RiskBadge: React.FC<{ level?: string }> = ({ level = "healthy" }) => (
  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[level] || styles.healthy}`}>
    {labels[level] || level}
  </span>
);

export default RiskBadge;
