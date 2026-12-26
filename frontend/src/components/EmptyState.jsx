const EmptyState = ({ icon: Icon, title, children, action }) => (
  <div className="flex flex-col items-center px-4 py-12 text-center">
    {Icon && (
      <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-base-200">
        <Icon className="size-6 text-primary" aria-hidden="true" />
      </span>
    )}
    <h3 className="text-lg font-semibold">{title}</h3>
    {children && <p className="mt-1 max-w-sm text-base-content/80">{children}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);
export default EmptyState;
