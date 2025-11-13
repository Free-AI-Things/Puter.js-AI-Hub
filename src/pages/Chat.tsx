import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChatSidebar } from "@/components/chat/ChatSidebar";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { ChatMessages } from "@/components/chat/ChatMessages";
import { ChatInput } from "@/components/chat/ChatInput";
import { useToast } from "@/hooks/use-toast";
import { Conversation, Message } from "@/types/chat";

const Chat = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [selectedModel, setSelectedModel] = useState("google/gemini-2.5-flash");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Check authentication on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      // @ts-ignore - Puter types
      if (window.puter && window.puter.auth) {
        // @ts-ignore
        const user = await window.puter.auth.getUser();
        if (user) {
          setIsAuthenticated(true);
          await loadConversations();
        } else {
          navigate("/auth");
        }
      } else {
        toast({
          title: "Error",
          description: "Puter SDK not loaded. Please refresh the page.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      navigate("/auth");
    } finally {
      setIsLoading(false);
    }
  };

  const loadConversations = async () => {
    try {
      // @ts-ignore
      const data = await window.puter.kv.get("conversations");
      if (data) {
        const parsed = JSON.parse(data);
        setConversations(parsed);
        if (parsed.length > 0) {
          loadConversation(parsed[0]);
        }
      }
    } catch (error) {
      console.error("Failed to load conversations:", error);
    }
  };

  const loadConversation = async (conversation: Conversation) => {
    setCurrentConversation(conversation);
    try {
      // @ts-ignore
      const data = await window.puter.kv.get(`conversation_${conversation.id}`);
      if (data) {
        setMessages(JSON.parse(data));
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.error("Failed to load messages:", error);
      setMessages([]);
    }
  };

  const saveConversation = async (convId: string, msgs: Message[]) => {
    try {
      // @ts-ignore
      await window.puter.kv.set(`conversation_${convId}`, JSON.stringify(msgs));
      
      // Update conversations list
      const updatedConvs = conversations.map(c => 
        c.id === convId 
          ? { ...c, updatedAt: Date.now(), preview: msgs[msgs.length - 1]?.content.substring(0, 50) || "" }
          : c
      );
      // @ts-ignore
      await window.puter.kv.set("conversations", JSON.stringify(updatedConvs));
      setConversations(updatedConvs);
    } catch (error) {
      console.error("Failed to save conversation:", error);
    }
  };

  const createNewConversation = async () => {
    const newConv: Conversation = {
      id: `conv_${Date.now()}`,
      title: "New Chat",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      model: selectedModel,
      preview: "",
    };
    
    const updated = [newConv, ...conversations];
    setConversations(updated);
    setCurrentConversation(newConv);
    setMessages([]);
    
    try {
      // @ts-ignore
      await window.puter.kv.set("conversations", JSON.stringify(updated));
    } catch (error) {
      console.error("Failed to create conversation:", error);
    }
  };

  const deleteConversation = async (id: string) => {
    try {
      // @ts-ignore
      await window.puter.kv.del(`conversation_${id}`);
      const updated = conversations.filter(c => c.id !== id);
      // @ts-ignore
      await window.puter.kv.set("conversations", JSON.stringify(updated));
      setConversations(updated);
      
      if (currentConversation?.id === id) {
        if (updated.length > 0) {
          loadConversation(updated[0]);
        } else {
          createNewConversation();
        }
      }
    } catch (error) {
      console.error("Failed to delete conversation:", error);
    }
  };

  const renameConversation = async (id: string, newTitle: string) => {
    const updated = conversations.map(c => 
      c.id === id ? { ...c, title: newTitle } : c
    );
    setConversations(updated);
    if (currentConversation?.id === id) {
      setCurrentConversation({ ...currentConversation, title: newTitle });
    }
    try {
      // @ts-ignore
      await window.puter.kv.set("conversations", JSON.stringify(updated));
    } catch (error) {
      console.error("Failed to rename conversation:", error);
    }
  };

  const handleSendMessage = async (content: string, imageData?: string) => {
    if (!currentConversation) {
      await createNewConversation();
      // Wait for state to update
      setTimeout(() => handleSendMessage(content, imageData), 100);
      return;
    }

    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      role: "user",
      content,
      timestamp: Date.now(),
      imageData,
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsStreaming(true);

    try {
      const aiMessage: Message = {
        id: `msg_${Date.now() + 1}`,
        role: "assistant",
        content: "",
        timestamp: Date.now(),
      };

      setMessages([...updatedMessages, aiMessage]);

      const prompt = imageData 
        ? [{ type: "text", text: content }, { type: "image_url", image_url: { url: imageData } }]
        : content;

      // @ts-ignore
      const stream = await window.puter.ai.chat(prompt, {
        model: selectedModel,
        stream: true,
      });

      let fullResponse = "";
      
      for await (const chunk of stream) {
        if (chunk.text) {
          fullResponse += chunk.text;
          setMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              ...updated[updated.length - 1],
              content: fullResponse,
            };
            return updated;
          });
        }
      }

      const finalMessages = [...updatedMessages, { ...aiMessage, content: fullResponse }];
      setMessages(finalMessages);
      await saveConversation(currentConversation.id, finalMessages);

      // Auto-title first message
      if (updatedMessages.length === 1) {
        const title = content.substring(0, 50) + (content.length > 50 ? "..." : "");
        await renameConversation(currentConversation.id, title);
      }
    } catch (error: any) {
      console.error("Chat error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    } finally {
      setIsStreaming(false);
    }
  };

  const handleLogout = async () => {
    try {
      // @ts-ignore
      await window.puter.auth.signOut();
      navigate("/auth");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-background">
      <ChatSidebar
        conversations={conversations}
        currentConversation={currentConversation}
        onSelectConversation={loadConversation}
        onNewConversation={createNewConversation}
        onDeleteConversation={deleteConversation}
        onRenameConversation={renameConversation}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />
      
      <div className="flex-1 flex flex-col">
        <ChatHeader
          selectedModel={selectedModel}
          onModelChange={setSelectedModel}
          onLogout={handleLogout}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />
        
        <ChatMessages messages={messages} isStreaming={isStreaming} />
        
        <ChatInput
          onSend={handleSendMessage}
          disabled={isStreaming}
          selectedModel={selectedModel}
        />
      </div>
    </div>
  );
};

export default Chat;
