import { Component, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

interface Props { children: ReactNode; title?: string; message?: string }

export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    if (!this.state.failed) return this.props.children;
    const { title = 'The editor ran into a problem', message = 'Your last saved version is safe in My Designs.' } = this.props;
    return (
      <div role="alert" className="grid min-h-dvh place-items-center p-6 text-center">
        <div>
          <h1 className="display text-3xl">{title}</h1>
          <p className="mt-3 text-ink-soft">{message}</p>
          <Button className="mt-6" onClick={() => window.location.reload()}>Reload the page</Button>
        </div>
      </div>
    );
  }
}
