import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import BatchSubjects from "@/pages/batch-subjects";
import SubjectVideos from "@/pages/subject-videos";
import VideoPlayer from "@/pages/video-player";
import MultiVideoViewer from "@/pages/multi-video-viewer";
import AdminDashboard from "@/pages/admin-dashboard";
import PDFContent from "@/pages/pdf-content";
import PPTContent from "@/pages/ppt-content";
import FilePreview from "@/pages/admin/file-preview";
import FileManagement from "@/pages/admin/file-management";
import PDFManagementNew from "@/pages/admin/pdf-management-new";
import PdfViewerPage from "@/pages/pdf-viewer";
import PDFManagerPage from "@/pages/pdf-manager";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/batch/:batchId" component={BatchSubjects} />
          <Route path="/batch/:batchId/course/:courseId" component={BatchSubjects} />
          <Route path="/batch/:batchId/subject/:subjectId" component={SubjectVideos} />
          <Route path="/batch/:batchId/course/:courseId/subject/:subjectId" component={SubjectVideos} />
          <Route path="/video/:videoId" component={VideoPlayer} />
          <Route path="/multi-video/:videoId" component={MultiVideoViewer} />
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/admin-dashboard" component={AdminDashboard} />
          <Route path="/admin/file-preview" component={FilePreview} />
          <Route path="/admin/file-management" component={FileManagement} />
          <Route path="/admin/pdf-management-new" component={PDFManagementNew} />
          <Route path="/pdf-content" component={PDFContent} />
          <Route path="/pdf-viewer/:id" component={PdfViewerPage} />
          <Route path="/pdf-manager" component={PDFManagerPage} />
          <Route path="/ppt-content" component={PPTContent} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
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
