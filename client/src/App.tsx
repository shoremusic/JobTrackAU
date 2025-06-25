import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import MainLayout from "@/components/layout/MainLayout";
import Dashboard from "@/pages/dashboard";
import Jobs from "@/pages/jobs";
import JobDetails from "@/pages/job-details";
import AddJob from "@/pages/add-job";
import Kanban from "@/pages/kanban";
import CvManagement from "@/pages/cv-management";
import Calendar from "@/pages/calendar";
import Analytics from "@/pages/analytics";
import Contacts from "@/pages/contacts";
import Settings from "@/pages/settings";
import InterviewPrep from "@/pages/interview-prep";
import InterviewSession from "@/pages/interview-session";

function Router() {
  return (
    <MainLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/jobs" component={Jobs} />
        <Route path="/jobs/:id" component={JobDetails} />
        <Route path="/add-job" component={AddJob} />
        <Route path="/kanban" component={Kanban} />
        <Route path="/cvs" component={CvManagement} />
        <Route path="/calendar" component={Calendar} />
        <Route path="/analytics" component={Analytics} />
        <Route path="/contacts" component={Contacts} />
        <Route path="/settings" component={Settings} />
        <Route path="/interview-prep" component={InterviewPrep} />
        <Route path="/interview-session/:id" component={InterviewSession} />
        <Route component={NotFound} />
      </Switch>
    </MainLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
