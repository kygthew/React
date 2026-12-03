import { Component } from "react";
import OfflineNotice from "./OfflineNotice";
import StatePanel from "./StatePanel";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidUpdate(previousProps) {
    if (this.state.error && previousProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    const chunkFailed = /dynamically imported module|Importing a module script failed|Failed to fetch/i.test(error.message);

    if (chunkFailed && !navigator.onLine) return <OfflineNotice />;

    return (
      <div className="page">
        <StatePanel variant="error" title="This page could not be displayed" text={error.message}>
          <button type="button" className="button button-primary" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </StatePanel>
      </div>
    );
  }
}

export default ErrorBoundary;
