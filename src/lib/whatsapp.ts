import { toast } from "@/hooks/use-toast";

const WHATSAPP_NUMBER = "923091617191";

/**
 * Detects if the user is on a mobile device
 */
function isMobile(): boolean {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
}

/**
 * Copies text to clipboard and shows a toast
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    toast({
      title: "Message copied!",
      description: "Paste it in the WhatsApp chat (Ctrl+V / Cmd+V)",
      duration: 5000,
    });
    return true;
  } catch {
    // Fallback for older browsers
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand("copy");
      document.body.removeChild(textArea);
      toast({
        title: "Message copied!",
        description: "Paste it in the WhatsApp chat (Ctrl+V / Cmd+V)",
        duration: 5000,
      });
      return true;
    } catch {
      document.body.removeChild(textArea);
      toast({
        title: "Couldn't copy automatically",
        description: "Please copy the message manually",
        variant: "destructive",
        duration: 5000,
      });
      return false;
    }
  }
}

/**
 * Opens WhatsApp using wa.me (lets WhatsApp handle app vs web detection)
 * On mobile: opens app directly
 * On desktop: WhatsApp servers redirect to web if no app installed
 */
export function openWhatsAppWithMessage(message: string): void {
  const encodedMessage = encodeURIComponent(message);
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`, "_blank");
}

/**
 * Opens WhatsApp Web directly (for users who know they want web)
 */
export function openWhatsAppWeb(message?: string): void {
  const url = message 
    ? `https://web.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(message)}`
    : `https://web.whatsapp.com/send?phone=${WHATSAPP_NUMBER}`;
  window.open(url, "_blank");
}

/**
 * Opens WhatsApp without a message (just opens the chat)
 */
export function openWhatsApp(): void {
  window.open(`https://wa.me/${WHATSAPP_NUMBER}`, "_blank");
}

/**
 * Smart send: On mobile opens directly, on desktop copies message + opens WhatsApp
 * This ensures desktop users always have their message ready to paste
 */
export async function sendToWhatsApp({ 
  message, 
  onSuccess 
}: { 
  message: string; 
  onSuccess?: () => void;
}): Promise<void> {
  if (isMobile()) {
    // Mobile: wa.me works perfectly, opens app with message
    openWhatsAppWithMessage(message);
    onSuccess?.();
  } else {
    // Desktop: Copy message first, then open WhatsApp
    // User can paste whether they end up in app or web
    await copyToClipboard(message);
    openWhatsAppWithMessage(message);
    onSuccess?.();
  }
}

export { isMobile };
