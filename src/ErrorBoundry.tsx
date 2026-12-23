import { Separator } from "@base-ui/react";
import {
  Component,
  type ErrorInfo,
  type ReactNode,
  useEffect,
  useState,
} from "react";
import { MdDangerous } from "react-icons/md";

// AI Disclosure: ErrorBoundary file is AI generated
// ALPHA ONLY: remove this file and its usages once the app leaves alpha.

type Details = {
  name: string;
  message: string;
  stack?: string;
  componentStack?: string;
  extra?: string;
};

function toDetails(err: unknown, componentStack?: string): Details {
  if (err instanceof Error) {
    const code = (err as Error & { code?: string }).code; // Firebase errors carry a code
    return {
      name: code ? `${err.name} (${code})` : err.name,
      message: err.message,
      stack: err.stack,
      componentStack,
    };
  }
  let message: string;
  try {
    message = typeof err === "string" ? err : JSON.stringify(err, null, 2);
  } catch {
    message = String(err);
  }
  return { name: "Unknown error", message, componentStack };
}

function ErrorScreen({ details }: { details: Details }) {
  return (
    <div className="min-h-screen bg-gray-950 p-6 text-gray-100 overflow-y-auto">
      <div className="mx-auto max-w-4xl space-y-4">
        <h1 className="text-3xl font-bold text-red-500 flex gap-2 items-center">
          <MdDangerous className="size-12 mt-1" />
          Critical Error
        </h1>
        <Separator className="h-px bg-gray-800" />
        <h2 className="text-xl font-medium text-white">{details.name}</h2>
        <pre className="whitespace-pre-wrap wrap-break-word rounded bg-gray-900 p-4 text-sm">
          {details.message}
        </pre>
        {details.extra && (
          <pre className="whitespace-pre-wrap wrap-break-word rounded bg-gray-900 p-4 text-xs">
            {details.extra}
          </pre>
        )}
        {details.stack && (
          <details open>
            <summary className="cursor-pointer text-sm text-gray-400">
              Stack trace
            </summary>
            <pre className="mt-2 overflow-auto rounded bg-gray-900 p-4 text-xs">
              {details.stack}
            </pre>
          </details>
        )}
        {details.componentStack && (
          <details>
            <summary className="cursor-pointer text-sm text-gray-400">
              Component stack
            </summary>
            <pre className="mt-2 overflow-auto rounded bg-gray-900 p-4 text-xs">
              {details.componentStack}
            </pre>
          </details>
        )}
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded bg-gray-800 px-3 py-1.5 text-sm hover:bg-gray-700"
            onClick={() =>
              navigator.clipboard?.writeText(
                [
                  details.name,
                  details.message,
                  details.extra,
                  details.stack,
                  details.componentStack,
                ]
                  .filter(Boolean)
                  .join("\n\n"),
              )
            }
          >
            Copy error
          </button>
          <button
            type="button"
            className="rounded bg-gray-800 px-3 py-1.5 text-sm hover:bg-gray-700"
            onClick={() => window.location.reload()}
          >
            Reload
          </button>
        </div>
      </div>
    </div>
  );
}

class RenderBoundary extends Component<
  { children: ReactNode; resetKey?: string },
  { error: unknown; componentStack?: string; hasError: boolean }
> {
  state = {
    error: null as unknown,
    componentStack: undefined as string | undefined,
    hasError: false,
  };

  static getDerivedStateFromError(error: unknown) {
    return { error, hasError: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error("[AlphaErrorBoundary]", error, info.componentStack);
    this.setState({ componentStack: info.componentStack ?? undefined });
  }

  componentDidUpdate(
    prevProps: { resetKey?: string },
    prevState: { hasError: boolean },
  ) {
    // Checking prevState avoids immediately clearing an error thrown by the page just navigated to
    if (prevState.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({
        error: null,
        componentStack: undefined,
        hasError: false,
      });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorScreen
          details={toDetails(this.state.error, this.state.componentStack)}
        />
      );
    }
    return this.props.children;
  }
}

export default function ErrorBoundary({
  children,
  resetKey,
}: {
  children: ReactNode;
  resetKey?: string;
}) {
  const [asyncError, setAsyncError] = useState<unknown>(null);
  const [prevResetKey, setPrevResetKey] = useState(resetKey);

  // Adjusting state during render avoids showing the old error for a frame on the new route
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setAsyncError(null);
  }

  useEffect(() => {
    const onRejection = (e: PromiseRejectionEvent) =>
      setAsyncError(e.reason ?? "Unhandled promise rejection");
    const onError = (e: ErrorEvent) => setAsyncError(e.error ?? e.message);
    window.addEventListener("unhandledrejection", onRejection);
    window.addEventListener("error", onError);
    return () => {
      window.removeEventListener("unhandledrejection", onRejection);
      window.removeEventListener("error", onError);
    };
  }, []);

  if (asyncError) {
    return <ErrorScreen details={toDetails(asyncError)} />;
  }
  return <RenderBoundary resetKey={resetKey}>{children}</RenderBoundary>;
}
