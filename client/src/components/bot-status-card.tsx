import { BotStatus } from "@shared/schema";
import { useLogoutBot } from "@/hooks/use-bot";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, QrCode, LogOut, Smartphone } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface BotStatusCardProps {
  status: BotStatus;
}

export function BotStatusCard({ status }: BotStatusCardProps) {
  const { mutate: logout, isPending: isLoggingOut } = useLogoutBot();

  return (
    <Card className="glass-card overflow-hidden border-none h-full relative">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
      
      <CardContent className="p-8 flex flex-col items-center justify-center min-h-[400px] relative z-10 text-center space-y-6">
        <AnimatePresence mode="wait">
          {status.state === "connecting" && (
            <motion.div
              key="connecting"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center"
            >
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6 relative">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
                <div className="absolute inset-0 rounded-full border-2 border-primary/20 animate-ping" />
              </div>
              <h2 className="text-2xl font-bold">Connecting...</h2>
              <p className="text-muted-foreground mt-2">Establishing connection to WhatsApp</p>
            </motion.div>
          )}

          {status.state === "connected" && (
            <motion.div
              key="connected"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center w-full"
            >
              <div className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center mb-6 shadow-inner relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-emerald-200/50 to-transparent" />
                <Smartphone className="w-12 h-12 text-primary" />
                <div className="absolute bottom-1 right-1 bg-white p-1 rounded-full shadow-sm">
                  <CheckCircle2 className="w-6 h-6 text-primary fill-emerald-100" />
                </div>
              </div>
              
              <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                Connected
              </h2>
              
              <div className="mt-6 p-4 rounded-2xl bg-secondary/50 border border-border w-full max-w-xs backdrop-blur-sm">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider text-xs mb-1">
                  Active Session
                </p>
                <p className="text-lg font-semibold truncate">
                  {status.user?.name || status.user?.id || "Unknown User"}
                </p>
              </div>

              <Button 
                variant="destructive" 
                onClick={() => logout()}
                disabled={isLoggingOut}
                className="mt-8 rounded-xl px-8 py-6 shadow-lg shadow-destructive/20 hover:shadow-xl hover:shadow-destructive/30 transition-all hover:-translate-y-0.5"
              >
                {isLoggingOut ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <LogOut className="w-4 h-4 mr-2" />}
                Disconnect Session
              </Button>
            </motion.div>
          )}

          {status.state === "qr" && status.qr && (
            <motion.div
              key="qr"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center w-full"
            >
              <div className="bg-white p-4 rounded-3xl shadow-xl shadow-black/5 border border-border mb-6 group relative">
                <div className="absolute -inset-1 bg-gradient-to-tr from-primary/30 to-emerald-400/30 rounded-[2rem] blur opacity-50 group-hover:opacity-100 transition duration-500" />
                <img 
                  src={status.qr} 
                  alt="WhatsApp QR Code" 
                  className="w-64 h-64 object-contain relative z-10" 
                />
              </div>
              
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <QrCode className="w-6 h-6 text-primary" />
                Scan QR Code
              </h2>
              <p className="text-muted-foreground mt-2 max-w-sm">
                Open WhatsApp on your phone, go to Linked Devices, and scan this code to connect.
              </p>
            </motion.div>
          )}

          {(status.state === "disconnected" || (!status.state && !status.qr)) && (
            <motion.div
              key="disconnected"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center"
            >
               <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-6">
                <Loader2 className="w-10 h-10 text-muted-foreground animate-spin" />
              </div>
              <h2 className="text-2xl font-bold">Initializing...</h2>
              <p className="text-muted-foreground mt-2">Waiting for bot service</p>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
