import { SdkType, type IDScanRecognizerResult } from "@idverse/idv-sdk-web";
import { useLayoutEffect, useRef, useState } from "react";
import { DetailsScreen, type DocumentInfo } from "./screens/DetailsScreen.tsx";
import { DoneScreen } from "./screens/DoneScreen.tsx";
import { ErrorScreen } from "./screens/ErrorScreen.tsx";
import { StartScreen } from "./screens/StartScreen.tsx";

// The session URL and token come from .env.local (see README.md).
// In production, your server creates a transaction with the Tenant API and
// passes its `transaction_public_token` to this page. Never put your Tenant API
// credentials in front-end code.
const SESSION_URL = import.meta.env.VITE_SDK_SESSION_URL;
const SESSION_TOKEN = import.meta.env.VITE_SDK_SESSION_TOKEN;

if (!SESSION_URL || !SESSION_TOKEN) {
  console.error(
    "Set VITE_SDK_SESSION_URL and VITE_SDK_SESSION_TOKEN in .env.local, then restart the dev server. See README.md.",
  );
}

// For these errors the SDK shows its own screen, where the user can try again
// (for example, after allowing camera access), so the app doesn't need to
// show anything.
const ERRORS_HANDLED_BY_SDK = new Set([
  "CameraNotAllowed",
  "CameraNotFound",
  "CameraNotAvailable",
  "CameraBusy",
  "BrowserNotSupported",
]);

// The flow is: start -> id-scan -> details -> face-scan -> done.
// During "id-scan" and "face-scan", the SDK's built-in screens cover the page.
type Step = "start" | "id-scan" | "details" | "face-scan" | "done" | "error";

export default function App() {
  const sdkRef = useRef<HTMLIdvSdkWebElement>(null);
  const [step, setStep] = useState<Step>("start");
  const [isSdkReady, setIsSdkReady] = useState(false);
  const [isFaceScanLoaded, setIsFaceScanLoaded] = useState(false);
  const [documentInfo, setDocumentInfo] = useState<DocumentInfo>();

  // Set up the SDK once, when <idv-sdk-web> is first on the page.
  // useLayoutEffect (rather than useEffect) adds the event listeners straight
  // away, before the SDK can fire its first event.
  useLayoutEffect(() => {
    const sdk = sdkRef.current!;

    // Options. Set them as properties, not JSX attributes: properties are type
    // checked, and some attribute names aren't what you'd expect (`enableDFA`
    // is `enable-d-f-a`). Every option not set here keeps its default,
    // including guided (semi-auto) capture for the ID.
    sdk.recognizers = [SdkType.IDScan, SdkType.FaceScan];
    // Document Fraud Analysis: checks the ID for signs of tampering. Off by default.
    sdk.enableDFA = true;
    // Face match: compares the selfie with the photo on the ID. Off by default.
    sdk.enableFaceMatch = true;
    // Your logo on the SDK's face scan intro screen. This must be a path on
    // your own site: full URLs (https://...) are ignored.
    sdk.faceScanIntroScreenLogoPath = "/lexisnexis-idverse-logo.svg";

    // Aborting this removes every listener below (see the cleanup function).
    const listeners = new AbortController();
    const { signal } = listeners;

    // Fired once the SDK has checked the session token. `true` means scans can
    // start. `false` means they can't, and a `fatalError` event says why.
    sdk.addEventListener(
      "authenticated",
      (event) => {
        if (event.detail) {
          setIsSdkReady(true);
        }
      },
      { signal },
    );

    // Fired after a scan has been captured, checked and uploaded.
    sdk.addEventListener(
      "scanSuccess",
      (event) => {
        const { sdkType, id, result } = event.detail;

        if (sdkType === SdkType.IDScan) {
          // `id` identifies the uploaded document in your IDVerse workspace.
          // Send it to your server if you want to look up the results there.
          console.log("ID scan complete. Document ID:", id);

          // `documentInfo` holds the main fields read from the ID, merged from
          // its printed text, barcode and MRZ. See "scanSuccess payloads" in the
          // API Reference for everything else in `result.details`.
          const idResult = result as IDScanRecognizerResult;
          setDocumentInfo(idResult.details.documentInfo);
          setStep("details");

          // Eager loading: download the face scan engine now, while the user
          // reads their details, so the face scan opens straight away.
          // Wait for it to finish before calling startFaceScan().
          sdk
            .loadFaceScan()
            .then(() => setIsFaceScanLoaded(true))
            .catch(console.error);
        }

        if (sdkType === SdkType.FaceScan) {
          console.log("Face scan complete. Liveness ID:", id);

          // Both scans are done. close() finalises the session and frees the
          // camera and engines. The session token can't be used again after this.
          sdk.close();
          setStep("done");
        }
      },
      { signal },
    );

    // Fired when a capture doesn't pass, for example a blurry ID or no face in
    // view. The SDK tells the user and lets them try again, so the app only
    // logs it. See "scanFail payloads" in the API Reference.
    sdk.addEventListener(
      "scanFail",
      (event) => console.warn("Scan failed:", event.detail),
      { signal },
    );

    // Fired when the user closes the face scan screen, for example after a
    // failed attempt. Go back to the details screen so they can try again.
    sdk.addEventListener("faceScanClosed", () => setStep("details"), {
      signal,
    });

    // Fired when something goes wrong that the user can't fix by retrying the
    // capture, such as an expired session token or a failed upload.
    sdk.addEventListener(
      "fatalError",
      (event) => {
        const { code, message } = event.detail;
        console.error(`SDK error: ${code}`, message);

        if (code === "BrowserNotSupported") {
          // The SDK shows its "not supported" screen when a scan starts, so
          // let the user press Start to see it.
          setIsSdkReady(true);
        } else if (!ERRORS_HANDLED_BY_SDK.has(code)) {
          setStep("error");
        }
      },
      { signal },
    );

    return () => listeners.abort();
  }, []);

  function startIdScan() {
    setStep("id-scan");
    // startIDScan() loads the ID scan engine first if it isn't loaded yet,
    // showing the SDK's own loading screen. To load it earlier, call
    // sdk.loadIDScan() after `authenticated`, as this app does for face scan.
    sdkRef.current!.startIDScan().catch((error) => {
      // The scan stopped early, for example because the user closed the SDK's
      // camera error. Go back to Start so they can try again, unless a
      // `fatalError` has already moved the app to the error screen.
      console.error(error);
      setStep((current) => (current === "id-scan" ? "start" : current));
    });
  }

  function startFaceScan() {
    setStep("face-scan");
    // Shows the SDK's face scan intro screen, then the selfie capture.
    sdkRef.current!.startFaceScan().catch(console.error);
  }

  return (
    <>
      {(step === "start" || step === "id-scan") && (
        <StartScreen
          isReady={isSdkReady && step === "start"}
          onStart={startIdScan}
        />
      )}

      {(step === "details" || step === "face-scan") && documentInfo && (
        <DetailsScreen
          documentInfo={documentInfo}
          isReady={isFaceScanLoaded && step === "details"}
          onContinue={startFaceScan}
        />
      )}

      {step === "done" && <DoneScreen />}

      {step === "error" && <ErrorScreen />}

      {/*
        The SDK itself. As soon as it's on the page it checks the session token,
        then fires `authenticated`. Keep it on the page for the whole flow: it
        shows its built-in screens on top of the page while a scan runs.
      */}
      <idv-sdk-web
        ref={sdkRef}
        session-url={SESSION_URL}
        session-token={SESSION_TOKEN}
      />
    </>
  );
}
