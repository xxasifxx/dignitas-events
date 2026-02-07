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
 * Attempts to open WhatsApp desktop app using native protocol
 * Falls back to wa.me if protocol doesn't work
 */
export function openWhatsAppDesktopApp(message: string): void {
  const encodedMessage = encodeURIComponent(message);
  
  // Try native whatsapp:// protocol first (launches desktop app directly)
  const nativeUrl = `whatsapp://send?phone=${WHATSAPP_NUMBER}&text=${encodedMessage}`;
  
  // Create a hidden iframe to attempt the protocol without navigation issues
  const iframe = document.createElement("iframe");
  iframe.style.display = "none";
  document.body.appendChild(iframe);
  
  // Set a timeout - if the app doesn't open, fall back to wa.me
  const timeout = setTimeout(() => {
    document.body.removeChild(iframe);
    // Fallback to wa.me (web-based, works universally)
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`, "_blank");
  }, 1500);
  
  // Try to open native app
  try {
    iframe.contentWindow?.location.replace(nativeUrl);
    
    // If we're still here after a moment, the app might have opened
    // Clear timeout on blur (app took focus)
    const handleBlur = () => {
      clearTimeout(timeout);
      document.body.removeChild(iframe);
      window.removeEventListener("blur", handleBlur);
    };
    window.addEventListener("blur", handleBlur);
    
    // Also try direct location change as backup
    setTimeout(() => {
      window.location.href = nativeUrl;
    }, 100);
  } catch {
    clearTimeout(timeout);
    document.body.removeChild(iframe);
    // Fallback to wa.me
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`, "_blank");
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
 * Smart send: On mobile opens directly, on desktop tries native app first
 * Copies message to clipboard as backup for desktop users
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
    // Desktop: Copy message first as backup
    await copyToClipboard(message);
    
    // Then try to open WhatsApp desktop app directly
    openWhatsAppDesktopApp(message);
    
    onSuccess?.();
  }
}

export { isMobile };
