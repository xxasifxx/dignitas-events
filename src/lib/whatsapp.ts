import { toast } from "@/hooks/use-toast";

const WHATSAPP_NUMBER = "923091617191";

interface SendWhatsAppOptions {
  message: string;
  onSuccess?: () => void;
}

/**
 * Detects if the user is on a mobile device
 */
function isMobile(): boolean {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
}

/**
 * Copies text to clipboard
 */
async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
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
      return true;
    } catch {
      document.body.removeChild(textArea);
      return false;
    }
  }
}

/**
 * Opens WhatsApp Web with the chat ready
 */
function openWhatsAppWeb(): void {
  window.open(`https://web.whatsapp.com/send?phone=${WHATSAPP_NUMBER}`, "_blank");
}

/**
 * Attempts to open WhatsApp desktop app using protocol handler
 */
function tryOpenWhatsAppDesktop(message: string): void {
  const encodedMessage = encodeURIComponent(message);
  
  // Create a hidden iframe to try the protocol
  const iframe = document.createElement("iframe");
  iframe.style.display = "none";
  document.body.appendChild(iframe);
  
  // Try the whatsapp:// protocol (works if desktop app is installed)
  iframe.src = `whatsapp://send?phone=${WHATSAPP_NUMBER}&text=${encodedMessage}`;
  
  // Clean up iframe after attempt
  setTimeout(() => {
    document.body.removeChild(iframe);
  }, 1000);
}

/**
 * Smart WhatsApp sender that handles mobile, desktop app, and web fallback
 */
export async function sendToWhatsApp({ message, onSuccess }: SendWhatsAppOptions): Promise<void> {
  const encodedMessage = encodeURIComponent(message);
  
  if (isMobile()) {
    // Mobile: wa.me links work directly
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`, "_blank");
    onSuccess?.();
    return;
  }
  
  // Desktop: Try to open WhatsApp desktop app first
  // We'll attempt the protocol and also prepare the fallback
  
  // First, copy message to clipboard as backup
  const copied = await copyToClipboard(message);
  
  // Try to open desktop app
  tryOpenWhatsAppDesktop(message);
  
  // Show toast with instructions
  toast({
    title: "Opening WhatsApp...",
    description: copied 
      ? "If WhatsApp doesn't open, your message has been copied. We'll open WhatsApp Web for you."
      : "If WhatsApp doesn't open, we'll redirect you to WhatsApp Web.",
    duration: 4000,
  });
  
  // After a delay, open WhatsApp Web as fallback
  // The user can close it if the desktop app opened successfully
  setTimeout(() => {
    openWhatsAppWeb();
    
    if (copied) {
      toast({
        title: "Message copied!",
        description: "Paste your message in the WhatsApp chat (Ctrl+V / Cmd+V)",
        duration: 6000,
      });
    }
    
    onSuccess?.();
  }, 1500);
}

/**
 * Opens WhatsApp directly (for "Open WhatsApp" buttons without a message)
 */
export function openWhatsApp(): void {
  if (isMobile()) {
    window.open(`https://wa.me/${WHATSAPP_NUMBER}`, "_blank");
  } else {
    // On desktop, go straight to WhatsApp Web
    openWhatsAppWeb();
  }
}
