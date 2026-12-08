import React, { useEffect } from "react";
import { Authenticator, useAuthenticator } from "@aws-amplify/ui-react";
import { signInWithRedirect } from "aws-amplify/auth";
import "@aws-amplify/ui-react/styles.css";
import { logEvent } from "../../utility/endpoints/UserEndpoints";
import Post from "../../utility/Post";

function SSOFooter() {
  const { route } = useAuthenticator((ctx) => [ctx.route]);
  const samlProvider = process.env.REACT_APP_SAML_PROVIDER_NAME;

  if (!samlProvider || (route !== "signIn" && route !== "signUp")) return null;

  return (
    <div className="mt-4 px-8 pb-6 flex flex-col items-center gap-3">
      <div className="flex w-full items-center gap-3 text-sm text-gray-400">
        <hr className="flex-1 border-gray-300 dark:border-gray-600" />
        <span>or</span>
        <hr className="flex-1 border-gray-300 dark:border-gray-600" />
      </div>
      <button
        type="button"
        onClick={() =>
          signInWithRedirect({ provider: { custom: samlProvider } })
        }
        className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
      >
        Sign in with SSO
      </button>
    </div>
  );
}

export default function Login(): JSX.Element {
  useEffect(() => {
    Post(logEvent(), {
      eventType: "view_page",
      metadata: {
        data: "new_token",
        page: "login",
      },
    });
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
      <Authenticator
        socialProviders={["google"]}
        formFields={{
          signIn: {
            username: {
              label: "Email",
              placeholder: "Enter your email",
            },
          },
          signUp: {
            username: {
              label: "Email",
              placeholder: "Enter your email",
              order: 1,
            },
            password: { order: 2 },
            confirm_password: { order: 3 },
          },
        }}
        components={{
          SignIn: {
            Footer: SSOFooter,
          },
          SignUp: {
            Footer: SSOFooter,
          },
        }}
      >
        {/* Hub listener in amplifyConfig.ts handles signedIn → window.location.replace('/') */}
        {() => <div />}
      </Authenticator>
    </div>
  );
}
