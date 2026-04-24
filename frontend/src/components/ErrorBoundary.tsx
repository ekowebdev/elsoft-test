import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertCircle, RefreshCcw } from "lucide-react";
import { Button } from "./ui/button";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl p-8 text-center border border-slate-100 dark:border-slate-800 animate-in fade-in zoom-in duration-500">
            <div className="inline-flex p-4 bg-red-50 dark:bg-red-900/20 rounded-2xl mb-6">
              <AlertCircle className="h-10 w-10 text-red-500" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Something went wrong</h1>
            <p className="text-slate-500 dark:text-slate-400 mb-8 font-medium">
              We've encountered an unexpected error. Don't worry, your data is safe.
            </p>
            <div className="space-y-3">
              <Button 
                onClick={() => window.location.reload()}
                className="w-full h-12 rounded-2xl font-bold flex items-center justify-center gap-2"
              >
                <RefreshCcw className="h-5 w-5" />
                Reload Application
              </Button>
              <Button 
                variant="ghost"
                onClick={() => this.setState({ hasError: false })}
                className="w-full h-12 rounded-2xl font-bold text-slate-500"
              >
                Try Again
              </Button>
            </div>
            {import.meta.env.DEV && (
                <div className="mt-8 p-4 bg-slate-100 dark:bg-slate-800 rounded-xl text-left overflow-auto max-h-40">
                    <pre className="text-xs text-red-500 font-mono">{this.state.error?.toString()}</pre>
                </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
