import type { IDScanRecognizerResult } from "@idverse/idv-sdk-web";
import { Layout } from "../components/Layout.tsx";

// The main fields read from the ID (`result.details.documentInfo` in the ID
// scan's `scanSuccess` event).
export type DocumentInfo = IDScanRecognizerResult["details"]["documentInfo"];

type DetailsScreenProps = {
  documentInfo: DocumentInfo;
  // False while the face scan engine loads, and while the face scan is open.
  isReady: boolean;
  onContinue: () => void;
};

export function DetailsScreen({
  documentInfo,
  isReady,
  onContinue,
}: DetailsScreenProps) {
  const fields = [
    { label: "Full name", value: documentInfo.fullName },
    { label: "Date of birth", value: formatDate(documentInfo.dateOfBirth?.date) },
    { label: "Document number", value: documentInfo.documentNumber },
    { label: "Expiry date", value: formatDate(documentInfo.dateOfExpiry?.date) },
  ];

  return (
    <Layout
      action={
        <button className="button" disabled={!isReady} onClick={onContinue}>
          {isReady ? "Continue" : "Getting ready…"}
        </button>
      }
    >
      <h1>Your details</h1>
      <p className="lead">
        We read these from your ID. Next, we'll take a short selfie video.
      </p>

      <dl className="details">
        {/* A field can be empty if the SDK couldn't read it, so skip those. */}
        {fields
          .filter((field) => field.value)
          .map((field) => (
            <div key={field.label}>
              <dt>{field.label}</dt>
              <dd>{field.value}</dd>
            </div>
          ))}
      </dl>
    </Layout>
  );
}

// Dates come as "YYYY-MM-DD". Show them in the user's own date format.
function formatDate(isoDate?: string) {
  if (!isoDate) {
    return "";
  }
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return date.toLocaleDateString(undefined, { dateStyle: "long" });
}
