import { useState } from "react";
import { Link, useLocation } from "react-router";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/Field";
import PasswordInput from "../components/PasswordInput";
import SubmitButton from "../components/SubmitButton";
import useLogin from "../hooks/useLogin";

const LoginPage = () => {
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });
  const location = useLocation();
  const { isPending, error, loginMutation } = useLogin();

  const handleLogin = (e) => {
    e.preventDefault();
    loginMutation(loginData);
  };

  return (
    <AuthLayout error={error}>
      <h1 className="text-xl font-semibold">Welcome back</h1>
      <p className="mt-1 text-base-content/80">Sign in to your account to continue your language journey</p>

      <form onSubmit={handleLogin} className="mt-6 space-y-5">
        <Field label="Email">
          {(control) => (
            <input
              {...control}
              type="email"
              autoComplete="email"
              placeholder="hello@example.com"
              className="input input-bordered w-full"
              value={loginData.email}
              onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
              required
            />
          )}
        </Field>

        <Field label="Password">
          {(control) => (
            <PasswordInput
              {...control}
              autoComplete="current-password"
              value={loginData.password}
              onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
              required
            />
          )}
        </Field>

        <SubmitButton isPending={isPending} pendingLabel="Signing in...">
          Sign in
        </SubmitButton>
      </form>

      <p className="mt-4 text-center">
        Don't have an account?{" "}
        <Link to="/signup" state={location.state} className="link inline-block py-2.5 font-medium">
          Create one
        </Link>
      </p>
    </AuthLayout>
  );
};
export default LoginPage;
