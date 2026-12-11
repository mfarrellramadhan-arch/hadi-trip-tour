import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';
import { Button, Card } from './ui';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Menangkap runtime error tak terduga di tree React agar aplikasi tidak menampilkan layar putih kosong.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught application error:', error, info.componentStack);
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background px-5 py-16">
          <Card className="w-full max-w-md space-y-5 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertTriangle aria-hidden="true" className="w-8 h-8 shrink-0" strokeWidth={1.75} />
            </div>
            <div className="space-y-2">
              <h1 className="font-heading text-h3 text-foreground">Terjadi Kesalahan Tampilan</h1>
              <p className="text-body-s text-muted-foreground">
                Maaf, halaman mengalami kendala saat memuat data. Silakan muat ulang halaman untuk melanjutkan.
              </p>
            </div>
            <Button type="button" onClick={this.handleReload} className="w-full">
              <RotateCw aria-hidden="true" className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              Muat Ulang Halaman
            </Button>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
