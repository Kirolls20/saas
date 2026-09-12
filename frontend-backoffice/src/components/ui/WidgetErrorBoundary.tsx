import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Card } from './Card';
import { ErrorState } from './ErrorState';

interface Props {
  /** Section name shown in the fallback, e.g. "Sales Overview". */
  title: string;
  children: ReactNode;
}

interface State {
  message: string | null;
}

/**
 * Last line of defence: a render error inside one widget degrades that
 * widget instead of taking down the whole operational screen.
 */
export class WidgetErrorBoundary extends Component<Props, State> {
  state: State = { message: null };

  static getDerivedStateFromError(error: unknown): State {
    return { message: error instanceof Error ? error.message : 'Unexpected error.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // eslint-disable-next-line no-console
    console.error(`[dashboard] ${this.props.title} failed to render`, error, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ message: null });
  };

  render() {
    if (this.state.message !== null) {
      return (
        <Card>
          <ErrorState
            title={`${this.props.title} failed to render.`}
            message={this.state.message}
            onRetry={this.handleRetry}
          />
        </Card>
      );
    }
    return this.props.children;
  }
}
