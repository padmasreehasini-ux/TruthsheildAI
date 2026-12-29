import { useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ReportModal } from './components/ReportModal';
import { HomePage } from './pages/HomePage';
import { CheckerPage } from './pages/CheckerPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { SafetyTipsPage } from './pages/SafetyTipsPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import {
  PageId,
  ReportEntry,
  VerificationMode,
  VerificationResult,
} from './types';
import {
  clearHistory,
  loadHistory,
  loadReports,
  saveHistoryItem,
} from './utils/storage';

const PAGE_HASHES: Record<PageId, string> = {
  home: '#home',
  news: '#news-checker',
  scam: '#scam-detector',
  url: '#url-checker',
  'how-it-works': '#how-it-works',
  'safety-tips': '#safety-tips',
  about: '#about',
  contact: '#contact',
};

function parseHashToPage(hash: string): PageId {
  const cleaned = hash.toLowerCase();
  const entry = (Object.entries(PAGE_HASHES) as Array<[PageId, string]>).find(
    ([, h]) => h === cleaned,
  );
  return entry ? entry[0] : 'home';
}

function fileToBase64(file: File): Promise<{ base64: string; mimeType: string; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      resolve({ base64, mimeType: file.type, dataUrl });
    };
    reader.onerror = () => reject(new Error('Could not read the uploaded screenshot file.'));
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>(() =>
    typeof window !== 'undefined' ? parseHashToPage(window.location.hash) : 'home',
  );

  // Shared verification workspace state
  const [mode, setMode] = useState<VerificationMode>('auto');
  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [enableLiveSearch, setEnableLiveSearch] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<VerificationResult | null>(null);

  // Local privacy-first history & reports
  const [history, setHistory] = useState<VerificationResult[]>(() => loadHistory());
  const [reports, setReports] = useState<ReportEntry[]>(() => loadReports());
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState<VerificationResult | null>(null);

  const resultsAnchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(parseHashToPage(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (page: PageId) => {
    setCurrentPage(page);
    if (page === 'news' || page === 'scam' || page === 'url') {
      setMode(page);
    } else if (page === 'home') {
      setMode('auto');
    }
    setError(null);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', PAGE_HASHES[page]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToResults = () => {
    setTimeout(() => {
      resultsAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleImageSelect = async (file: File | null) => {
    setImageFile(file);
    if (!file) {
      setImagePreview(null);
      return;
    }
    try {
      const encoded = await fileToBase64(file);
      setImagePreview(encoded.dataUrl);
    } catch {
      setError('Could not preview the selected screenshot. Please try another PNG or JPG file.');
      setImageFile(null);
      setImagePreview(null);
    }
  };

  const runVerification = async (overrideMode?: VerificationMode) => {
    const activeMode = overrideMode || mode;
    const trimmed = text.trim();

    if (trimmed.length < 3 && !imageFile) {
      setError('Please paste a message, claim, article, or website URL — or upload a screenshot to analyze.');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      let imageBase64: string | undefined;
      let imageMimeType: string | undefined;

      if (imageFile) {
        const encoded = await fileToBase64(imageFile);
        imageBase64 = encoded.base64;
        imageMimeType = encoded.mimeType;
      }

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: trimmed,
          mode: activeMode,
          enableLiveSearch,
          imageBase64,
          imageMimeType,
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok || !payload.result) {
        throw new Error(
          typeof payload.error === 'string'
            ? payload.error
            : 'Verification could not be completed right now. Please try again.',
        );
      }

      const result = payload.result as VerificationResult;
      setCurrentResult(result);
      setHistory(saveHistoryItem(result));
      scrollToResults();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the verification service. Please check your connection and try again.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectDemo = (
    demoResult: VerificationResult,
    sampleText: string,
    sampleMode: VerificationMode,
  ) => {
    setError(null);
    setText(sampleText);
    setMode(sampleMode);
    setImageFile(null);
    setImagePreview(null);
    setCurrentResult({ ...demoResult, timestamp: new Date().toISOString() });
    setHistory(saveHistoryItem({ ...demoResult, timestamp: new Date().toISOString() }));
    scrollToResults();
  };

  const handleSelectHistory = (item: VerificationResult) => {
    setCurrentResult(item);
    scrollToResults();
  };

  const handleClearHistory = () => {
    clearHistory();
    setHistory([]);
  };

  const handleOpenReport = (result?: VerificationResult) => {
    setReportTarget(result || null);
    setReportModalOpen(true);
  };

  const handleReportSubmitted = (entry: ReportEntry) => {
    setReports((prev) => [entry, ...prev]);
  };

  return (
    <div className="flex min-h-screen flex-col text-slate-100">
      <Navbar currentPage={currentPage} onNavigate={navigate} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8">
        {currentPage === 'home' && (
          <HomePage
            mode={mode}
            onModeChange={setMode}
            text={text}
            onTextChange={setText}
            imagePreview={imagePreview}
            imageName={imageFile?.name || null}
            onImageSelect={handleImageSelect}
            enableLiveSearch={enableLiveSearch}
            onToggleLiveSearch={setEnableLiveSearch}
            onSubmit={() => runVerification()}
            isLoading={isLoading}
            error={error}
            onClearError={() => setError(null)}
            currentResult={currentResult}
            onSelectDemo={handleSelectDemo}
            history={history}
            onSelectHistory={handleSelectHistory}
            onClearHistory={handleClearHistory}
            onReport={handleOpenReport}
            onNavigate={navigate}
            resultsAnchorRef={resultsAnchorRef}
          />
        )}

        {(currentPage === 'news' || currentPage === 'scam' || currentPage === 'url') && (
          <CheckerPage
            checkerMode={currentPage}
            text={text}
            onTextChange={setText}
            imagePreview={imagePreview}
            imageName={imageFile?.name || null}
            onImageSelect={handleImageSelect}
            enableLiveSearch={enableLiveSearch}
            onToggleLiveSearch={setEnableLiveSearch}
            onSubmit={() => runVerification(currentPage)}
            isLoading={isLoading}
            error={error}
            onClearError={() => setError(null)}
            currentResult={currentResult}
            onSelectDemo={handleSelectDemo}
            onReport={handleOpenReport}
            resultsAnchorRef={resultsAnchorRef}
          />
        )}

        {currentPage === 'how-it-works' && <HowItWorksPage onNavigate={navigate} />}
        {currentPage === 'safety-tips' && <SafetyTipsPage />}
        {currentPage === 'about' && <AboutPage onNavigate={navigate} />}
        {currentPage === 'contact' && (
          <ContactPage
            reports={reports}
            onOpenReportModal={() => handleOpenReport()}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />

      <ReportModal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        targetResult={reportTarget}
        onSubmitted={handleReportSubmitted}
      />
    </div>
  );
}
