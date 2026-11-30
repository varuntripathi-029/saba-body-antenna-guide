import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** What to show if a child crashes. Defaults to nothing (for decorative parts like backgrounds). */
  fallback?: ReactNode;
  name: string;
}

interface State {
  failed: boolean;
}

/** Keeps one broken part (a WebGL background, an animation) from blanking the whole page. */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[${this.props.name}] crashed and was skipped:`, error, info.componentStack);
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
  }
}
