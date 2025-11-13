import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { 
  MessageSquare, Mic, Volume2, Image as ImageIcon, Sparkles, Send, Loader2, 
  Wand2, Eye, Video, Zap, Search, X, Copy, Check, StopCircle, Download, Info
} from "lucide-react";
import { AI_MODELS, IMAGE_GEN_MODELS, TTS_VOICES, TTS_MODELS, TRANSCRIPTION_MODELS, getAllProviders, searchModels } from "@/services/puterModels";

declare global {
  interface Window {
    puter: any;
  }
}

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  imageUrl?: string;
}

const AIHub = () => {
  const { toast } = useToast();
  const [isReady, setIsReady] = useState(false);
  const [activeTab, setActiveTab] = useState("chat");
  
  // Chat state
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [selectedModel, setSelectedModel] = useState("google/gemini-2.5-flash");
  const [isStreaming, setIsStreaming] = useState(false);
  const [modelSearch, setModelSearch] = useState("");
  const [providerFilter, setProviderFilter] = useState("all");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<any>(null);
  
  // Voice state
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [transcriptionModel, setTranscriptionModel] = useState("gpt-4o-mini-transcribe");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  
  // TTS state
  const [ttsText, setTtsText] = useState("");
  const [ttsVoice, setTtsVoice] = useState("alloy");
  const [ttsModel, setTtsModel] = useState("gpt-4o-mini-tts");
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [generatedAudio, setGeneratedAudio] = useState<HTMLAudioElement | null>(null);
  
  // OCR state
  const [ocrImage, setOcrImage] = useState<File | null>(null);
  const [ocrResult, setOcrResult] = useState("");
  const [ocrProvider, setOcrProvider] = useState("aws-textract");
  const [isProcessingOcr, setIsProcessingOcr] = useState(false);

  // Image Generation state
  const [imgGenPrompt, setImgGenPrompt] = useState("");
  const [imgGenModel, setImgGenModel] = useState("gpt-image-1-mini");
  const [generatedImage, setGeneratedImage] = useState<HTMLImageElement | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imgGenQuality, setImgGenQuality] = useState("low");
  const [followUpPrompt, setFollowUpPrompt] = useState("");
  
  // Video Generation state
  const [videoPrompt, setVideoPrompt] = useState("");
  const [videoDuration, setVideoDuration] = useState("4");
  const [videoResolution, setVideoResolution] = useState("720x1280");

  // Filtered models
  const filteredModels = modelSearch 
    ? searchModels(modelSearch)
    : providerFilter === "all" 
      ? AI_MODELS 
      : AI_MODELS.filter(m => m.provider === providerFilter);

  // Check Puter availability
  useEffect(() => {
    const checkPuter = () => {
      if (window.puter) {
        setIsReady(true);
        toast({
          title: "Connected",
          description: "Puter SDK ready! 500+ AI models available.",
        });
      } else {
        setTimeout(checkPuter, 100);
      }
    };
    checkPuter();
  }, [toast]);

  // Scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Chat functions
  const handleSendMessage = async () => {
    if (!input.trim() || isStreaming) return;

    const userMessage: Message = {
      role: "user",
      content: input,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsStreaming(true);

    try {
      const stream = await window.puter.ai.chat(input, {
        model: selectedModel,
        stream: true,
      });

      let fullResponse = "";
      const assistantMessage: Message = {
        role: "assistant",
        content: "",
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, assistantMessage]);

      for await (const chunk of stream) {
        if (chunk.text) {
          fullResponse += chunk.text;
          setMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1].content = fullResponse;
            return newMessages;
          });
        }
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    } finally {
      setIsStreaming(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    toast({
      title: "Chat Cleared",
      description: "All messages have been removed.",
    });
  };

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
    toast({
      title: "Copied",
      description: "Message copied to clipboard!",
    });
  };

  // Voice recording functions
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      toast({
        title: "Recording Started",
        description: "Speak now...",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to start recording",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      toast({
        title: "Recording Stopped",
        description: "Click 'Transcribe' to convert to text",
      });
    }
  };

  const handleAudioFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAudioFile(e.target.files[0]);
      setAudioBlob(null);
    }
  };

  const transcribeAudio = async () => {
    const sourceBlob = audioBlob || audioFile;
    if (!sourceBlob) return;

    try {
      setIsStreaming(true);
      const result = await window.puter.ai.speech2txt(sourceBlob, {
        model: transcriptionModel
      });
      
      toast({
        title: "Transcription Complete",
        description: "Audio has been transcribed!",
      });

      const userMessage: Message = {
        role: "user",
        content: result.text || result || "Transcription completed",
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, userMessage]);
      setAudioBlob(null);
      setAudioFile(null);
      setActiveTab("chat");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to transcribe audio",
        variant: "destructive",
      });
    } finally {
      setIsStreaming(false);
    }
  };

  // TTS functions
  const handleTextToSpeech = async () => {
    if (!ttsText.trim()) return;

    try {
      setIsGeneratingAudio(true);
      const audio = await window.puter.ai.txt2speech(ttsText, {
        provider: "openai",
        voice: ttsVoice,
        model: ttsModel,
      });
      setGeneratedAudio(audio);
      audio.play();
      
      toast({
        title: "Audio Generated",
        description: "Playing audio now. You can download it below.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to generate speech",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  const downloadAudio = () => {
    if (!generatedAudio) return;
    
    const link = document.createElement('a');
    link.href = generatedAudio.src;
    link.download = `tts-${Date.now()}.mp3`;
    link.click();
    
    toast({
      title: "Download Started",
      description: "Audio file is downloading...",
    });
  };

  // OCR functions
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setOcrImage(e.target.files[0]);
      setOcrResult("");
    }
  };

  const handleOCR = async () => {
    if (!ocrImage) return;

    try {
      setIsProcessingOcr(true);
      const result = await window.puter.ai.img2txt(ocrImage, {
        provider: ocrProvider
      });
      setOcrResult(typeof result === 'string' ? result : JSON.stringify(result, null, 2));
      
      toast({
        title: "OCR Complete",
        description: "Text extracted from image!",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to process image",
        variant: "destructive",
      });
    } finally {
      setIsProcessingOcr(false);
    }
  };

  const downloadOcrText = () => {
    if (!ocrResult) return;
    
    const blob = new Blob([ocrResult], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ocr-result-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "Download Started",
      description: "Text file is downloading...",
    });
  };

  // Image generation function
  const handleGenerateImage = async () => {
    if (!imgGenPrompt.trim()) return;

    try {
      setIsGeneratingImage(true);
      const image = await window.puter.ai.txt2img(imgGenPrompt, {
        model: imgGenModel,
        quality: imgGenQuality,
      });
      
      setGeneratedImage(image);
      
      toast({
        title: "Image Generated!",
        description: "Your image has been created successfully!",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to generate image",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingImage(false);
    }
  };

  if (!isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-secondary/20 to-background">
        <div className="text-center space-y-6">
          <Sparkles className="w-20 h-20 mx-auto text-primary animate-pulse-glow" />
          <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Loading Puter AI Hub
          </h2>
          <p className="text-muted-foreground">Connecting to 500+ AI models...</p>
          <div className="w-64 h-2 bg-secondary rounded-full overflow-hidden mx-auto">
            <div className="h-full bg-gradient-to-r from-primary to-accent animate-pulse w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-background">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-xl sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Sparkles className="w-8 h-8 text-primary animate-pulse-glow" />
                <div className="absolute inset-0 bg-primary/20 blur-xl animate-pulse" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                  AI Hub
                </h1>
                <p className="text-xs text-muted-foreground">Powered by Puter.js • 500+ Models</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 flex-1 max-w-md">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search models..."
                  value={modelSearch}
                  onChange={(e) => setModelSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={providerFilter} onValueChange={setProviderFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Provider" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Providers</SelectItem>
                  {getAllProviders().map(provider => (
                    <SelectItem key={provider} value={provider}>{provider}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <Select value={selectedModel} onValueChange={setSelectedModel}>
              <SelectTrigger className="w-[220px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-[400px]">
                {filteredModels.map((model) => (
                  <SelectItem key={model.id} value={model.id}>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{model.provider}</span>
                      <span>{model.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-8 bg-card/50 backdrop-blur p-1">
            <TabsTrigger value="chat" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              <span className="hidden sm:inline">Chat</span>
            </TabsTrigger>
            <TabsTrigger value="voice" className="flex items-center gap-2">
              <Mic className="w-4 h-4" />
              <span className="hidden sm:inline">Voice</span>
            </TabsTrigger>
            <TabsTrigger value="tts" className="flex items-center gap-2">
              <Volume2 className="w-4 h-4" />
              <span className="hidden sm:inline">TTS</span>
            </TabsTrigger>
            <TabsTrigger value="imagegen" className="flex items-center gap-2">
              <Wand2 className="w-4 h-4" />
              <span className="hidden sm:inline">Image Gen</span>
            </TabsTrigger>
            <TabsTrigger value="ocr" className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4" />
              <span className="hidden sm:inline">OCR</span>
            </TabsTrigger>
          </TabsList>

          {/* Chat Tab - ChatGPT-like UI */}
          <TabsContent value="chat" className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="text-sm text-muted-foreground">
                {filteredModels.find(m => m.id === selectedModel)?.name || selectedModel}
              </div>
              {messages.length > 0 && (
                <Button variant="outline" size="sm" onClick={clearChat}>
                  <X className="w-4 h-4 mr-2" />
                  Clear
                </Button>
              )}
            </div>
            
            <Card className="h-[calc(100vh-350px)] overflow-y-auto p-4 space-y-4 bg-card/50 backdrop-blur">
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-center">
                  <div className="space-y-6 max-w-2xl">
                    <Sparkles className="w-16 h-16 mx-auto text-primary/50 animate-pulse" />
                    <div>
                      <h3 className="text-2xl font-bold mb-2">How can I help you today?</h3>
                      <p className="text-muted-foreground">
                        Choose from 500+ AI models. Ask anything, analyze images, or get creative!
                      </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left">
                      <Button 
                        variant="outline" 
                        className="h-auto py-4 px-4 flex flex-col items-start gap-2"
                        onClick={() => setInput("Explain quantum computing in simple terms")}
                      >
                        <Zap className="w-5 h-5 text-primary" />
                        <div>
                          <div className="font-medium">Explain a concept</div>
                          <div className="text-xs text-muted-foreground">Quantum computing basics</div>
                        </div>
                      </Button>
                      <Button 
                        variant="outline" 
                        className="h-auto py-4 px-4 flex flex-col items-start gap-2"
                        onClick={() => setInput("Write a creative story about an AI")}
                      >
                        <Sparkles className="w-5 h-5 text-primary" />
                        <div>
                          <div className="font-medium">Creative writing</div>
                          <div className="text-xs text-muted-foreground">AI story</div>
                        </div>
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"} group`}
                  >
                    {msg.role === "assistant" && (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
                        <Sparkles className="w-4 h-4 text-white" />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] p-4 rounded-2xl relative ${
                        msg.role === "user"
                          ? "bg-gradient-to-br from-primary to-accent text-primary-foreground ml-auto"
                          : "bg-secondary/50 backdrop-blur"
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                      {msg.role === "assistant" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="absolute -bottom-8 right-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => copyMessage(msg.content)}
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                    {msg.role === "user" && (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-secondary to-secondary/50 flex items-center justify-center flex-shrink-0">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                ))
              )}
              {isStreaming && messages[messages.length - 1]?.role === "assistant" && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating response...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </Card>

            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Message AI... (Shift+Enter for new line)"
                  className="min-h-[60px] max-h-[200px] resize-none pr-12 bg-card/50 backdrop-blur"
                  disabled={isStreaming}
                />
                <div className="absolute bottom-2 right-2 text-xs text-muted-foreground">
                  {input.length} chars
                </div>
              </div>
              <Button
                onClick={handleSendMessage}
                disabled={isStreaming || !input.trim()}
                size="lg"
                className="px-6 bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity"
              >
                {isStreaming ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
            </div>
          </TabsContent>

          {/* Voice Tab */}
          <TabsContent value="voice" className="space-y-4">
            <Card className="p-8 text-center space-y-6 bg-card/50 backdrop-blur">
              <div className="space-y-4">
                <Mic className={`w-24 h-24 mx-auto ${isRecording ? "text-red-500 animate-pulse" : "text-primary animate-pulse-glow"}`} />
                <h3 className="text-2xl font-bold">Voice to Text</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  {isRecording ? "Recording in progress... Click 'Stop' when done" : "Record your voice or upload an audio file"}
                </p>
              </div>

              <div className="space-y-4">
                <Select value={transcriptionModel} onValueChange={setTranscriptionModel}>
                  <SelectTrigger className="max-w-xs mx-auto">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TRANSCRIPTION_MODELS.map(model => (
                      <SelectItem key={model.id} value={model.id}>
                        {model.name} {model.description && `(${model.description})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="flex gap-4 justify-center flex-wrap">
                  {!isRecording ? (
                    <Button onClick={startRecording} size="lg" className="bg-gradient-to-r from-primary to-accent">
                      <Mic className="w-5 h-5 mr-2" />
                      Start Recording
                    </Button>
                  ) : (
                    <Button onClick={stopRecording} size="lg" variant="destructive">
                      <StopCircle className="w-5 h-5 mr-2" />
                      Stop Recording
                    </Button>
                  )}
                </div>

                <div className="space-y-2 pt-4 border-t border-border">
                  <label className="text-sm font-medium block">Or Upload Audio File:</label>
                  <input
                    type="file"
                    accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm"
                    onChange={handleAudioFileUpload}
                    className="w-full max-w-md mx-auto p-2 border border-border rounded-lg bg-input text-sm"
                  />
                  {audioFile && (
                    <p className="text-xs text-muted-foreground">
                      Selected: {audioFile.name}
                    </p>
                  )}
                </div>
              </div>

              {(audioBlob || audioFile) && (
                <div className="space-y-4 pt-4 border-t border-border">
                  <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    {audioBlob ? "Recording" : "Audio file"} ready for transcription
                  </p>
                  <Button onClick={transcribeAudio} size="lg" className="bg-gradient-to-r from-primary to-accent" disabled={isStreaming}>
                    {isStreaming ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Zap className="w-5 h-5 mr-2" />}
                    Transcribe to Chat
                  </Button>
                </div>
              )}
            </Card>
          </TabsContent>

          {/* TTS Tab */}
          <TabsContent value="tts" className="space-y-4">
            <Card className="p-6 space-y-6 bg-card/50 backdrop-blur">
              <div className="text-center">
                <Volume2 className="w-12 h-12 mx-auto text-primary mb-4 animate-pulse-glow" />
                <h3 className="text-2xl font-bold mb-2">Text to Speech</h3>
                <p className="text-muted-foreground">Convert any text to natural-sounding speech</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Voice</label>
                  <Select value={ttsVoice} onValueChange={setTtsVoice}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TTS_VOICES.map((voice) => (
                        <SelectItem key={voice} value={voice}>
                          {voice.charAt(0).toUpperCase() + voice.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Model</label>
                  <Select value={ttsModel} onValueChange={setTtsModel}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TTS_MODELS.map((model) => (
                        <SelectItem key={model.id} value={model.id}>
                          {model.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Textarea
                value={ttsText}
                onChange={(e) => setTtsText(e.target.value)}
                placeholder="Enter text to convert to speech..."
                className="min-h-[200px]"
              />

              <Button
                onClick={handleTextToSpeech}
                disabled={isGeneratingAudio || !ttsText.trim()}
                className="w-full bg-gradient-to-r from-primary to-accent"
                size="lg"
              >
                {isGeneratingAudio ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Volume2 className="w-5 h-5 mr-2" />
                    Generate Speech
                  </>
                )}
              </Button>

              {generatedAudio && (
                <div className="pt-4 border-t border-border space-y-4">
                  <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    Audio generated successfully!
                  </p>
                  <Button
                    onClick={downloadAudio}
                    variant="outline"
                    className="w-full"
                    size="lg"
                  >
                    <Volume2 className="w-5 h-5 mr-2" />
                    Download Audio
                  </Button>
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Image Generation Tab */}
          <TabsContent value="imagegen" className="space-y-4">
            <Card className="p-6 space-y-6 bg-card/50 backdrop-blur">
              <div className="text-center">
                <Wand2 className="w-12 h-12 mx-auto text-primary mb-4 animate-pulse-glow" />
                <h3 className="text-2xl font-bold mb-2">Image Generation</h3>
                <p className="text-muted-foreground">Create stunning images from text descriptions</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Model</label>
                  <Select value={imgGenModel} onValueChange={setImgGenModel}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {IMAGE_GEN_MODELS.map((model) => (
                        <SelectItem key={model.id} value={model.id}>
                          {model.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Quality</label>
                  <Select value={imgGenQuality} onValueChange={setImgGenQuality}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {imgGenModel === "dall-e-3" ? (
                        <>
                          <SelectItem value="standard">Standard</SelectItem>
                          <SelectItem value="hd">HD</SelectItem>
                        </>
                      ) : (
                        <>
                          <SelectItem value="low">Low (Fastest)</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High (Best)</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Textarea
                value={imgGenPrompt}
                onChange={(e) => setImgGenPrompt(e.target.value)}
                placeholder="Describe the image you want to generate... (e.g., 'A futuristic city with neon lights and flying cars')"
                className="min-h-[150px]"
              />

              <Button
                onClick={handleGenerateImage}
                disabled={isGeneratingImage || !imgGenPrompt.trim()}
                className="w-full bg-gradient-to-r from-primary to-accent"
                size="lg"
              >
                {isGeneratingImage ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Generating Image...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5 mr-2" />
                    Generate Image
                  </>
                )}
              </Button>

              {generatedImage && (
                <div className="space-y-4 pt-4 border-t border-border">
                  <div className="relative group">
                    <img
                      src={generatedImage.src}
                      alt="Generated"
                      className="w-full rounded-lg border-2 border-primary/50 shadow-2xl"
                    />
                    <Button
                      onClick={() => {
                        const a = document.createElement('a');
                        a.href = generatedImage.src;
                        a.download = `generated-${Date.now()}.png`;
                        a.click();
                        toast({
                          title: "Download Started",
                          description: "Image is downloading...",
                        });
                      }}
                      className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-r from-primary to-accent"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  </div>
                  
                  <div className="p-4 bg-muted/50 rounded-lg border border-border flex items-start gap-3">
                    <Info className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-muted-foreground">
                      <p className="font-medium mb-1">Image Editing Note:</p>
                      <p>Puter.js doesn't currently support follow-up image editing (like Nano Banana's img2img). To modify this image, you'll need to generate a new one with a different prompt.</p>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          </TabsContent>

          {/* OCR Tab */}
          <TabsContent value="ocr" className="space-y-4">
            <Card className="p-6 space-y-6 bg-card/50 backdrop-blur">
              <div className="text-center">
                <ImageIcon className="w-12 h-12 mx-auto text-primary mb-4 animate-pulse-glow" />
                <h3 className="text-2xl font-bold mb-2">OCR - Text Extraction</h3>
                <p className="text-muted-foreground">Extract text from images with optical character recognition</p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2">
                    <label className="text-sm font-medium">OCR Provider</label>
                    <Select value={ocrProvider} onValueChange={setOcrProvider}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="aws-textract">AWS Textract (Default)</SelectItem>
                        <SelectItem value="mistral">Mistral OCR (Multilingual)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Upload Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="w-full p-2 border border-border rounded-lg bg-input"
                  />
                </div>

                {ocrImage && (
                  <div className="space-y-4">
                    <img
                      src={URL.createObjectURL(ocrImage)}
                      alt="Preview"
                      className="w-full max-h-[300px] object-contain rounded-lg border border-border"
                    />

                    <Button
                      onClick={handleOCR}
                      disabled={isProcessingOcr}
                      className="w-full bg-gradient-to-r from-primary to-accent"
                      size="lg"
                    >
                      {isProcessingOcr ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin mr-2" />
                          Extracting Text...
                        </>
                      ) : (
                        <>
                          <ImageIcon className="w-5 h-5 mr-2" />
                          Extract Text
                        </>
                      )}
                    </Button>
                  </div>
                )}

                {ocrResult && (
                  <div className="space-y-2 pt-4 border-t border-border">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">Extracted Text:</label>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => copyMessage(ocrResult)}>
                          <Copy className="w-3 h-3 mr-2" />
                          Copy
                        </Button>
                        <Button size="sm" variant="outline" onClick={downloadOcrText}>
                          <Download className="w-3 h-3 mr-2" />
                          Download TXT
                        </Button>
                      </div>
                    </div>
                    <Textarea
                      value={ocrResult}
                      readOnly
                      className="min-h-[200px] font-mono text-sm"
                    />
                  </div>
                )}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 backdrop-blur-lg mt-12">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <div>
              <p>Powered by <a href="https://puter.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Puter.js</a></p>
              <p className="text-xs">500+ AI Models • Unlimited Possibilities</p>
            </div>
            <div>
              <p>
                Created by{" "}
                <a
                  href="https://github.com/maruf009sultan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline font-medium"
                >
                  maruf009sultan
                </a>
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AIHub;
