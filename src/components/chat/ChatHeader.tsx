import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Menu, LogOut, Brain } from "lucide-react";
import { AVAILABLE_MODELS } from "@/types/chat";

interface ChatHeaderProps {
  selectedModel: string;
  onModelChange: (model: string) => void;
  onLogout: () => void;
  onToggleSidebar: () => void;
}

export const ChatHeader = ({
  selectedModel,
  onModelChange,
  onLogout,
  onToggleSidebar,
}: ChatHeaderProps) => {
  const currentModel = AVAILABLE_MODELS.find((m) => m.id === selectedModel);

  return (
    <header className="border-b border-border bg-card p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleSidebar}
          className="lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </Button>
        
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="font-semibold text-lg">AI Chat</h1>
            <p className="text-xs text-muted-foreground">
              {currentModel?.provider} • {currentModel?.name}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Select value={selectedModel} onValueChange={onModelChange}>
          <SelectTrigger className="w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {AVAILABLE_MODELS.map((model) => (
              <SelectItem key={model.id} value={model.id}>
                <div className="flex flex-col">
                  <span className="font-medium">{model.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {model.provider}
                  </span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button variant="ghost" size="icon" onClick={onLogout} title="Sign Out">
          <LogOut className="w-5 h-5" />
        </Button>
      </div>
    </header>
  );
};
