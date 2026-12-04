// Vangnet: een fout in de reviewlaag mag de testsite nooit leeg maken.
import { Component, type ErrorInfo, type ReactNode } from "react";

export default class Grens extends Component<{ children: ReactNode }, { kapot: boolean }> {
  state = { kapot: false };

  static getDerivedStateFromError() {
    return { kapot: true };
  }

  componentDidCatch(fout: Error, info: ErrorInfo) {
    console.error("Reviewlaag gestopt na een fout", fout, info.componentStack);
  }

  render() {
    return this.state.kapot ? null : this.props.children;
  }
}
