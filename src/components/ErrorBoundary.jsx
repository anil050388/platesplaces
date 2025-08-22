import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, msg: "" };
  }
  static getDerivedStateFromError(err) {
    return { hasError: true, msg: err?.message || "Something went wrong." };
  }
  componentDidCatch(err, info) {
    // Keep this – super helpful if something still goes wrong
    console.error("ErrorBoundary caught:", err, info);
  }
  render() {
    if (this.state.hasError) {
      return <div className="helper error" style={{ marginTop: 8 }}>{this.state.msg}</div>;
    }
    return this.props.children;
  }
}
