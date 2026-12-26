import Avatar from "./Avatar";

// Stream's chat components with this app's avatar
const StreamAvatar = ({ image, name, className = "" }) => (
  <div className={`str-chat__avatar ${className}`} title={name}>
    <Avatar src={image} name={name} size="sm" />
  </div>
);
export default StreamAvatar;
