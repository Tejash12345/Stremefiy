import { useState } from "react";
import { Link, useLocation } from "react-router";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/Field";
import PasswordInput from "../components/PasswordInput";
import SubmitButton from "../components/SubmitButton";
import useSignUp from "../hooks/useSignUp";

const SignUpPage = () => {
  const [signupData, setSignupData] = useState({
    fullName: "",
    email: "",
    password: "",
  });
  const location = useLocation();
  const { isPending, error, signupMutation } = useSignUp();

  const handleSignup = (e) => {
    e.preventDefault();
    signupMutation(signupData);
  };

  return (
    <AuthLayout error={error}>
      <h1 className="text-xl font-semibold">Create an account</h1>
      <p className="mt-1 text-base-content/80">Join Streamify and start your language learning adventure</p>

      <form onSubmit={handleSignup} className="mt-6 space-y-5">
        <Field label="Full name">
          {(control) => (
            <input
              {...control}
              type="text"
              autoComplete="name"
              maxLength={60}
              className="input input-bordered w-full"
              value={signupData.fullName}
              onChange={(e) => setSignupData({ ...signupData, fullName: e.target.value })}
              required
            />
          )}
        </Field>

        <Field label="Email">
          {(control) => (
            <input
              {...control}
              type="email"
              autoComplete="email"
              placeholder="hello@example.com"
              className="input input-bordered w-full"
              value={signupData.email}
              onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
              required
            />
          )}
        </Field>

        <Field label="Password" hint="At least 6 characters">
          {(control) => (
            <PasswordInput
              {...control}
              autoComplete="new-password"
              minLength={6}
              value={signupData.password}
              onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
              required
            />
          )}
        </Field>

        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input type="checkbox" className="checkbox-primary checkbox" required />
          <span className="text-sm">I agree to the terms of service and privacy policy</span>
        </label>

        <SubmitButton isPending={isPending} pendingLabel="Creating your account...">
          Create account
        </SubmitButton>
      </form>

      <p className="mt-4 text-center">
        Already have an account?{" "}
        <Link to="/login" state={location.state} className="link inline-block py-2.5 font-medium">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default SignUpPage;
