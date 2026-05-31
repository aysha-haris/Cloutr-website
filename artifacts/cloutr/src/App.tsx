import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BoardProvider } from "@/lib/BoardContext";
import NotFound from "@/pages/not-found";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Home from "@/pages/Home";
import BlogList from "@/pages/BlogList";
import Article from "@/pages/Article";
import Category from "@/pages/Category";
import Shop from "@/pages/Shop";
import Board from "@/pages/Board";
import Admin from "@/pages/Admin";

const queryClient = new QueryClient();

function Router() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow w-full">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/shop" component={Shop} />
          <Route path="/board" component={Board} />
          <Route path="/blog" component={BlogList} />
          <Route path="/blog/:slug" component={Article} />
          <Route path="/category/:slug" component={Category} />
          <Route path="/admin" component={Admin} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BoardProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </BoardProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
