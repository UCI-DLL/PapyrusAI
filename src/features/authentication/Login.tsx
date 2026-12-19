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
        <hr className="flex-1 border-gray-300" />
        <span>or</span>
        <hr className="flex-1 border-gray-300" />
      </div>
      <button
        type="button"
        onClick={() =>
          signInWithRedirect({ provider: { custom: samlProvider } })
        }
        className="w-full rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
      >
        Sign in with SSO
      </button>
    </div>
  );
}

function LoginHeader() {
  return (
    <div className="authentication__logo">
      <img src="/dll-logo-nobackground.png" alt="PapyrusAI" />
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
    <div className="authentication">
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
          Header: LoginHeader,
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
