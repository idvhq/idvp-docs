import { IdCardIcon, SelfieIcon } from "../components/Icons.tsx";
import { Layout } from "../components/Layout.tsx";

type StartScreenProps = {
  // False until the SDK has checked the session, and while a scan is running.
  isReady: boolean;
  onStart: () => void;
};

export function StartScreen({ isReady, onStart }: StartScreenProps) {
  return (
    <Layout
      action={
        <button className="button" disabled={!isReady} onClick={onStart}>
          {isReady ? "Start" : "Getting ready…"}
        </button>
      }
    >
      <h1>Verify your identity</h1>
      <p className="lead">It only takes a couple of minutes. You'll need to:</p>

      <ol className="steps">
        <li className="step">
          <span className="step-icon">
            <IdCardIcon />
          </span>
          <span>
            <span className="step-title">Scan your ID</span>
            <span className="step-text">
              Passport, driver licence or national ID card
            </span>
          </span>
        </li>
        <li className="step">
          <span className="step-icon">
            <SelfieIcon />
          </span>
          <span>
            <span className="step-title">Take a selfie</span>
            <span className="step-text">
              A short video to check it's really you
            </span>
          </span>
        </li>
      </ol>

      <p className="tip">
        Find a well-lit spot, and allow camera access when your browser asks.
      </p>
    </Layout>
  );
}
