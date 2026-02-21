import { useState } from "react";
import { useSendMessage } from "@/hooks/use-bot";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Send, Loader2, Phone, MessageSquare } from "lucide-react";
import { motion } from "framer-motion";

export function MessageForm() {
  const [number, setNumber] = useState("");
  const [message, setMessage] = useState("");
  const { mutate: sendMessage, isPending } = useSendMessage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!number || !message) return;

    sendMessage(
      { number, message },
      {
        onSuccess: () => {
          setMessage(""); // Clear message only, keep number for convenience
        },
      }
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <Card className="glass-card overflow-hidden border-none ring-1 ring-border/50">
        <div className="h-1 bg-gradient-to-r from-primary to-emerald-400" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Send className="w-6 h-6 text-primary" />
            Send Message
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Phone className="w-4 h-4" /> WhatsApp Number
              </label>
              <Input
                placeholder="e.g. 628123456789"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                className="bg-background/50 border-2 focus:ring-primary/20 focus:border-primary transition-all rounded-xl py-6"
              />
              <p className="text-xs text-muted-foreground ml-1">
                Include country code (e.g. 62 for Indonesia)
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <MessageSquare className="w-4 h-4" /> Message Content
              </label>
              <Textarea
                placeholder="Type your message here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="min-h-[120px] bg-background/50 border-2 focus:ring-primary/20 focus:border-primary transition-all rounded-xl resize-none"
              />
            </div>

            <Button
              type="submit"
              disabled={isPending || !number || !message}
              className="w-full h-12 text-lg font-semibold rounded-xl bg-gradient-to-r from-primary to-emerald-600 hover:from-primary/90 hover:to-emerald-600/90 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all hover:-translate-y-0.5"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  Send Message
                  <Send className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
