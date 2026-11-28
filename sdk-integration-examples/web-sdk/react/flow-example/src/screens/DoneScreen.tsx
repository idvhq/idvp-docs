import { CheckIcon } from "../components/Icons.tsx";
import { Layout } from "../components/Layout.tsx";

export function DoneScreen() {
  return (
    <Layout>
      <div className="status">
        <span className="status-icon status-icon-success">
          <CheckIcon />
        </span>
        <h1>Thanks, you're all done</h1>
        <p className="lead">
          We've received your ID and selfie. You can close this page.
        </p>
      </div>
    </Layout>
  );
}
