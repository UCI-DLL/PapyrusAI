import { Amplify } from "aws-amplify";
import { Hub } from "aws-amplify/utils";
import { fetchAuthSession } from "aws-amplify/auth";

const userPoolId = process.env.REACT_APP_COGNITO_USER_POOL_ID;
const userPoolClientId = process.env.REACT_APP_COGNITO_CLIENT_ID;
const cognitoDomain = process.env.REACT_APP_COGNITO_DOMAIN;
const appOrigin = window.location.origin;

if (!userPoolId || !userPoolClientId || !cognitoDomain) {
  console.error(
    "[amplifyConfig] Missing Cognito env vars — auth will not work.\n" +
      `  REACT_APP_COGNITO_USER_POOL_ID: ${userPoolId}\n` +
      `  REACT_APP_COGNITO_CLIENT_ID: ${userPoolClientId}\n` +
      `  REACT_APP_COGNITO_DOMAIN: ${cognitoDomain}`
  );
} else {
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId,
        userPoolClientId,
        loginWith: {
          oauth: {
            domain: cognitoDomain,
            scopes: ["email", "openid", "profile"],
            redirectSignIn: [appOrigin + "/login/"],
            redirectSignOut: [appOrigin + "/login/"],
            responseType: "code",
          },
        },
      },
    },
  });
}

Hub.listen("auth", async ({ payload }) => {
  if (payload.event === "signedIn") {
    // After Amplify auth completes (email/password, Google, or SAML callback),
    // do a full reload so App.tsx runAuth picks up the new Amplify session.
    window.location.replace("/");
    return;
  }

  if (payload.event === "tokenRefresh") {
    try {
      const session = await fetchAuthSession();
      const token = session.tokens?.accessToken?.toString();
      if (token) localStorage.setItem("papyrusai_access_token", token);
    } catch {
      // token refresh failed; axiosSetup 401 handler will clear auth
    }
  }

  if (payload.event === "signedOut") {
    localStorage.removeItem("papyrusai_access_token");
    localStorage.removeItem("papyrusai_user");
    localStorage.removeItem("sessionId");
    localStorage.removeItem("papyrusai_is_admin_panel_user");
  }
});
