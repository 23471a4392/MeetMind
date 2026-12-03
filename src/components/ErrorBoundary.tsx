import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected rendering error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 32, maxWidth: 520, margin: '64px auto' }} className="card">
          <div className="card-body">
            <div className="flex items-center gap-2" style={{ color: 'var(--accent-danger)', marginBottom: 8 }}>
              <AlertTriangle size={20} />
              <strong>Something went wrong in MeetMind</strong>
            </div>
            <p className="muted" style={{ marginTop: 0 }}>
              {this.state.message}
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.hash = '';
                window.location.assign('/dashboard');
              }}
            >
              <RotateCcw size={15} /> Reload Workspace
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
