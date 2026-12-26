const SubmitButton = ({ isPending, pendingLabel, children }) => (
  <button type="submit" className="btn btn-primary w-full" disabled={isPending}>
    {isPending ? (
      <>
        <span className="loading loading-spinner loading-sm" aria-hidden="true" />
        {pendingLabel}
      </>
    ) : (
      children
    )}
  </button>
);
export default SubmitButton;
