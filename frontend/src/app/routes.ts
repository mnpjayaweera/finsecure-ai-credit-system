import { createBrowserRouter } from "react-router";
import { Landing } from "./pages/Landing";
import { BusinessDashboard } from "./pages/BusinessDashboard";
import { BankDashboard } from "./pages/BankDashboard";
import { BankApplications } from "./pages/BankApplications";
import { BankClients } from "./pages/BankClients";
import { BankAnalytics } from "./pages/BankAnalytics";
import { ApplicationReview } from "./pages/ApplicationReview";
import { CreditReport } from "./pages/CreditReport";
import { Login } from "./pages/Login";
import { Transactions } from "./pages/Transactions";
import { Loans } from "./pages/Loans";
import { Register } from "./pages/Register";
import { Settings } from "./pages/Settings";
import { AIAnalysis } from "./pages/AIAnalysis";
import { Chatbot } from "./pages/Chatbot";
import { BankCompare } from "./pages/BankCompare";

export const router = createBrowserRouter([
  { path: "/", Component: Landing },
  { path: "/login", Component: Login },
  { path: "/register", Component: Register },
  { path: "/business", Component: BusinessDashboard },
  { path: "/transactions", Component: Transactions },
  { path: "/loans", Component: Loans },
  { path: "/banks", Component: BankCompare },
  { path: "/bank", Component: BankDashboard },
  { path: "/bank/applications", Component: BankApplications },
  { path: "/bank/clients", Component: BankClients },
  { path: "/bank/analytics", Component: BankAnalytics },
  { path: "/bank/application/:id", Component: ApplicationReview },
  { path: "/report", Component: CreditReport },
  { path: "/settings", Component: Settings },
  { path: "/ai-analysis", Component: AIAnalysis },
  { path: "/chatbot", Component: Chatbot },
]);
