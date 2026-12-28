import { Component, type ReactNode } from "react";

interface RenderErrorBoundaryProps {
  /** Shown instead of `children` once rendering them has thrown. */
  fallback: ReactNode;
  onError: () => void;
  children: ReactNode;
}

/** Contains a render error so the surrounding UI stays usable. */
export class RenderErrorBoundary extends Component<
  RenderErrorBoundaryProps,
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
