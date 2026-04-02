import { useEffect, useState } from "react";
import { getFaviconUrl, convertToPng } from "../lib/favicon";

const App = () => {
  const [tab, setTab] = useState<chrome.tabs.Tab | null>(null);
  const [pngDataUrl, setPngDataUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUnsupported, setIsUnsupported] = useState(false);

  useEffect(() => {
    const fetchTab = async () => {
      try {
        const [currentTab] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });
        if (currentTab && currentTab.url) {
          if (
            currentTab.url.startsWith("http://") ||
            currentTab.url.startsWith("https://")
          ) {
            setTab(currentTab);
            
            // Try tab.favIconUrl first, then fallback to API
            const faviconUrl = currentTab.favIconUrl || getFaviconUrl(currentTab.url, 128);
            
            try {
              const dataUrl = await convertToPng(faviconUrl);
              setPngDataUrl(dataUrl);
            } catch (error) {
              console.warn("Primary conversion failed, trying fallback API...", error);
              try {
                const fallbackUrl = getFaviconUrl(currentTab.url, 128);
                const dataUrl = await convertToPng(fallbackUrl);
                setPngDataUrl(dataUrl);
              } catch (fallbackError) {
                console.error("All favicon retrieval methods failed:", fallbackError);
              }
            }
          } else {
            setIsUnsupported(true);
          }
        }
      } catch (error) {
        console.error("Failed to query tab:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTab();
  }, []);

  const handleDownload = () => {
    if (!pngDataUrl || !tab || !tab.url) return;
    const a = document.createElement("a");
    a.href = pngDataUrl;
    try {
      const host = new URL(tab.url).hostname;
      a.download = `${host}-slack-reaction.png`;
      a.click();
    } catch (e) {
      a.download = "favicon-slack-reaction.png";
      a.click();
    }
  };

  if (isLoading) {
    return (
      <div className="w-[20rem] p-4 bg-zinc-900 text-white text-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="w-[20rem] p-6 bg-zinc-900 text-white flex flex-col items-center gap-4">
      <h1 className="text-lg font-bold">Favicon to Slack</h1>

      {tab && tab.url && (
        <div className="text-sm text-zinc-400 truncate w-full text-center">
          {new URL(tab.url).hostname}
        </div>
      )}

      {pngDataUrl ? (
        <div className="p-6 bg-zinc-800 rounded-lg shadow-inner flex items-center justify-center">
          <img
            src={pngDataUrl}
            alt="Favicon Preview"
            className="w-16 h-16 object-contain"
          />
        </div>
      ) : (
        <div className="p-6 bg-zinc-800 rounded-lg shadow-inner flex items-center justify-center">
          <div className="text-zinc-500 italic text-sm text-center">
            {isUnsupported
              ? "Favicons can only be retrieved from http(s) pages."
              : "Favicon not found or unavailable"}
          </div>
        </div>
      )}

      <button
        onClick={handleDownload}
        disabled={!pngDataUrl}
        className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-700 disabled:text-zinc-500 rounded-md transition-all font-semibold shadow-lg active:scale-95"
      >
        Download PNG
      </button>

      <div className="mt-2 space-y-1">
        <p className="text-[10px] text-zinc-500 text-center">
          Optimized for Slack reactions (128x128 PNG)
        </p>
      </div>
    </div>
  );
};

export default App;
