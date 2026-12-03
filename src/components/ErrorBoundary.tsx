import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onError: () => void;
  /** สิ่งที่แสดงแทนเมื่อพัง (ไม่ระบุ = ไม่แสดงอะไร) */
  fallback?: ReactNode;
}

export default class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
  }
}
