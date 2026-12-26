import { useState } from "react";
import { MapPinIcon } from "lucide-react";
import { LANGUAGES } from "../constants";
import { capitialize } from "../lib/utils";
import Field from "./Field";
import PhotoPicker from "./PhotoPicker";
import SubmitButton from "./SubmitButton";

const BIO_LENGTH = 300;

const REQUIRED = {
  fullName: "Please enter your name",
  bio: "Please write a sentence about yourself",
  nativeLanguage: "Please choose your native language",
  learningLanguage: "Please choose the language you are learning",
  location: "Please enter where you live",
};

const validate = (profile) => {
  const errors = {};
  for (const [field, message] of Object.entries(REQUIRED)) {
    if (!profile[field].trim()) errors[field] = message;
  }
  if (profile.nativeLanguage && profile.nativeLanguage === profile.learningLanguage) {
    errors.learningLanguage = "Choose a language that is different from your native one";
  }
  return errors;
};

const LanguageSelect = ({ placeholder, ...props }) => (
  <select {...props} className={`select select-bordered w-full ${props["aria-invalid"] ? "select-error" : ""}`}>
    <option value="">{placeholder}</option>
    {LANGUAGES.map((language) => (
      <option key={language} value={language}>
        {capitialize(language)}
      </option>
    ))}
  </select>
);

const ProfileForm = ({ user, onSubmit, isPending, submitLabel, pendingLabel }) => {
  const [profile, setProfile] = useState({
    fullName: user.fullName || "",
    bio: user.bio || "",
    nativeLanguage: user.nativeLanguage || "",
    learningLanguage: user.learningLanguage || "",
    location: user.location || "",
  });
  const [errors, setErrors] = useState({});

  const setField = (e) => {
    const { name, value } = e.target;
    setProfile({ ...profile, [name]: value });
    setErrors({ ...errors, [name]: undefined });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validate(profile);
    setErrors(found);

    const [firstWrong] = Object.keys(REQUIRED).filter((field) => found[field]);
    if (firstWrong) e.currentTarget.elements[firstWrong].focus();
    else onSubmit(profile);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <PhotoPicker user={user} name={profile.fullName} />

      <Field label="Full name" error={errors.fullName}>
        {(control) => (
          <input
            {...control}
            type="text"
            name="fullName"
            autoComplete="name"
            maxLength={60}
            value={profile.fullName}
            onChange={setField}
            className={`input input-bordered w-full ${errors.fullName ? "input-error" : ""}`}
          />
        )}
      </Field>

      <Field
        label="Bio"
        error={errors.bio}
        hint={`What you like to talk about, and how you want to practise. ${profile.bio.length}/${BIO_LENGTH}`}
      >
        {(control) => (
          <textarea
            {...control}
            name="bio"
            rows={3}
            maxLength={BIO_LENGTH}
            value={profile.bio}
            onChange={setField}
            className={`textarea textarea-bordered w-full text-base ${errors.bio ? "textarea-error" : ""}`}
          />
        )}
      </Field>

      <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
        <Field label="Native language" error={errors.nativeLanguage}>
          {(control) => (
            <LanguageSelect
              {...control}
              name="nativeLanguage"
              placeholder="Choose a language"
              value={profile.nativeLanguage}
              onChange={setField}
            />
          )}
        </Field>

        <Field label="Learning language" error={errors.learningLanguage}>
          {(control) => (
            <LanguageSelect
              {...control}
              name="learningLanguage"
              placeholder="Choose a language"
              value={profile.learningLanguage}
              onChange={setField}
            />
          )}
        </Field>
      </div>

      <Field label="Location" error={errors.location}>
        {(control) => (
          <div className="relative">
            <MapPinIcon
              className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-base-content/80"
              aria-hidden="true"
            />
            <input
              {...control}
              type="text"
              name="location"
              maxLength={80}
              placeholder="City, Country"
              value={profile.location}
              onChange={setField}
              className={`input input-bordered w-full pl-10 ${errors.location ? "input-error" : ""}`}
            />
          </div>
        )}
      </Field>

      <SubmitButton isPending={isPending} pendingLabel={pendingLabel}>
        {submitLabel}
      </SubmitButton>
    </form>
  );
};
export default ProfileForm;
