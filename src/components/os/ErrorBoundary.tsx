import { Component, type ReactNode } from "react";

interface Props {
  appTitle: string;
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error(`[${this.props.appTitle}] crashed:`, error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
          <p className="text-sm font-medium text-[var(--os-fg)]">
            {this.props.appTitle} ran into a problem.
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="rounded-full bg-[var(--os-surface-2)] px-3 py-1 text-xs font-medium text-[var(--os-fg)]"
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
