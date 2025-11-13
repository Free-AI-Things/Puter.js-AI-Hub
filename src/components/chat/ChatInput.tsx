import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Image, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ChatInputProps {
  onSend: (message: string, imageData?: string) => void;
  disabled: boolean;
  selectedModel: string;
}

export const ChatInput = ({ onSend, disabled, selectedModel }: ChatInputProps) => {
  const [message, setMessage] = useState("");
  const [imageData, setImageData] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleSend = () => {
    if (message.trim() || imageData) {
      onSend(message.trim(), imageData || undefined);
      setMessage("");
      setImageData(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid File",
        description: "Please select an image file",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please select an image smaller than 5MB",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setImageData(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const supportsVision = selectedModel.includes("gpt-") || 
                         selectedModel.includes("claude") || 
                         selectedModel.includes("gemini");

  return (
    <div className="border-t border-border bg-card p-4">
      <div className="max-w-4xl mx-auto space-y-3">
        {imageData && (
          <div className="relative inline-block">
            <img
              src={imageData}
              alt="Selected"
              className="max-h-32 rounded-lg border border-border"
            />
            <Button
              size="sm"
              variant="destructive"
              className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
              onClick={() => setImageData(null)}
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        )}
        
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message... (Shift+Enter for new line)"
              disabled={disabled}
              className="min-h-[60px] max-h-[200px] resize-none pr-12"
            />
            {supportsVision && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-2 bottom-2"
                onClick={() => fileInputRef.current?.click()}
                disabled={disabled}
              >
                <Image className="w-4 h-4" />
              </Button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />
          </div>
          
          <Button
            onClick={handleSend}
            disabled={disabled || (!message.trim() && !imageData)}
            size="lg"
            className="px-6"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
        
        <p className="text-xs text-muted-foreground text-center">
          {supportsVision ? "This model supports image analysis" : "Text-only model"} • 
          AI can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
};
