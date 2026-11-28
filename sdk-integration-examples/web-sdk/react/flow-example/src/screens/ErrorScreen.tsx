import { AlertIcon } from "../components/Icons.tsx";
import { Layout } from "../components/Layout.tsx";

export function ErrorScreen() {
  return (
    <Layout
      action={
        // Reloading starts again with the same session token, which only works
        // if the session hasn't expired or been closed. In production, get a
        // new token from your server before starting again.
        <button className="button" onClick={() => window.location.reload()}>
          Try again
        </button>
      }
    >
      <div className="status">
        <span className="status-icon status-icon-error">
          <AlertIcon />
        </span>
        <h1>We couldn't verify your identity</h1>
        <p className="lead">
          Your connection may have dropped, or this verification link may have
          expired. Try again to start over.
        </p>
      </div>
    </Layout>
  );
}
