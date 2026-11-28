import type { DetailedHTMLProps, HTMLAttributes } from "react";

// Loads the SDK's types, including the global `HTMLIdvSdkWebElement` type.
import "@idverse/idv-sdk-web";

// Lets you write <idv-sdk-web> in JSX. The SDK is a web component, so React
// doesn't know its tag. The app only passes these two attributes in JSX: every
// other option is set as a typed property on the element (see App.tsx).
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "idv-sdk-web": DetailedHTMLProps<
        HTMLAttributes<HTMLIdvSdkWebElement>,
        HTMLIdvSdkWebElement
      > & {
        "session-url"?: string;
        "session-token"?: string;
      };
    }
  }
}
