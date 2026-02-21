import { useBotStatus } from "@/hooks/use-bot";
import { MessageForm } from "@/components/message-form";
import { BotStatusCard } from "@/components/bot-status-card";
import { motion } from "framer-motion";
import { MessageSquareText } from "lucide-react";

export default function Dashboard() {
  const { data: status, isLoading, error } = useBotStatus();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-muted"></div>
            <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
          </div>
          <p className="text-muted-foreground font-medium animate-pulse">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="max-w-md w-full glass-card p-8 rounded-2xl text-center">
          <div className="w-12 h-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl font-bold">!</span>
          </div>
          <h2 className="text-xl font-bold text-destructive mb-2">Connection Error</h2>
          <p className="text-muted-foreground mb-4">Failed to connect to the bot service. Is the server running?</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-6 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
      <div className="absolute -top-20 -right-20 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-40 -left-20 w-72 h-72 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />

      <div className="container max-w-6xl mx-auto px-4 py-8 relative z-10">
        <header className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-primary to-emerald-600 rounded-2xl shadow-lg shadow-primary/20">
              <MessageSquareText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">WA Bot</h1>
              <p className="text-sm text-muted-foreground">Control Panel</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full ${status?.state === 'connected' ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'bg-amber-500'}`} />
            <span className="text-sm font-medium text-muted-foreground capitalize">
              {status?.state || 'Unknown'}
            </span>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="h-full"
          >
            <BotStatusCard status={status || { state: "connecting" }} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className={`transition-all duration-500 ${status?.state !== 'connected' ? 'opacity-50 pointer-events-none blur-sm grayscale' : ''}`}>
              <MessageForm />
            </div>
            
            {status?.state !== 'connected' && (
              <div className="text-center mt-4 p-4 rounded-xl bg-muted/50 border border-dashed border-border text-muted-foreground text-sm">
                Connect the bot to enable messaging features
              </div>
            )}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
