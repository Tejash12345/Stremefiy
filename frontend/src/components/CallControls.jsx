import { forwardRef } from "react";
import {
  DefaultReactionsMenu,
  defaultReactions,
  DeviceSelectorAudioInput,
  DeviceSelectorAudioOutput,
  DeviceSelectorVideo,
  MenuToggle,
  OwnCapability,
  Restricted,
  SpeakingWhileMutedNotification,
  useCall,
  useCallStateHooks,
  useToggleCallRecording,
} from "@stream-io/video-react-sdk";
import {
  CircleIcon,
  MicIcon,
  MicOffIcon,
  MonitorUpIcon,
  PhoneOffIcon,
  SettingsIcon,
  SmilePlusIcon,
  SwitchCameraIcon,
  VideoIcon,
  VideoOffIcon,
} from "lucide-react";
import toast from "react-hot-toast";

const canShareScreen = Boolean(navigator.mediaDevices?.getDisplayMedia);
const isPhone = window.matchMedia("(pointer: coarse)").matches;

const ControlButton = forwardRef(({ label, className = "bg-white/15 hover:bg-white/25", children, ...props }, ref) => (
  <button
    ref={ref}
    type="button"
    className={`btn btn-circle size-12 min-h-12 border-0 text-white disabled:bg-white/5 disabled:text-white/40 ${className}`}
    aria-label={label}
    title={label}
    {...props}
  >
    {children}
  </button>
));
ControlButton.displayName = "ControlButton";

const ReactionsToggle = forwardRef(({ menuShown }, ref) => (
  <ControlButton ref={ref} label="Send a reaction" aria-expanded={menuShown}>
    <SmilePlusIcon className="size-5" />
  </ControlButton>
));
ReactionsToggle.displayName = "ReactionsToggle";

const DevicesToggle = forwardRef(({ menuShown }, ref) => (
  <ControlButton ref={ref} label="Choose camera, microphone and speaker" aria-expanded={menuShown}>
    <SettingsIcon className="size-5" />
  </ControlButton>
));
DevicesToggle.displayName = "DevicesToggle";

const isOff = "bg-error !text-error-content hover:bg-error/80";
const isActive = "bg-primary !text-primary-content hover:bg-primary/80";

const CallControls = ({ onLeave }) => {
  const call = useCall();
  const { useCameraState, useHasOngoingScreenShare, useMicrophoneState, useScreenShareState } = useCallStateHooks();
  const { microphone, optimisticIsMute: isMicOff } = useMicrophoneState();
  const { camera, optimisticIsMute: isCameraOff } = useCameraState();
  const { screenShare, optimisticIsMute: isNotSharing } = useScreenShareState();
  const isScreenShared = useHasOngoingScreenShare();
  const { toggleCallRecording, isAwaitingResponse, isCallRecordingInProgress } = useToggleCallRecording();

  const toggle = (device, name) =>
    device.toggle().catch((error) => {
      if (device === screenShare && error.name === "NotAllowedError") return; // closed the browser's dialog
      console.error(`Error toggling the ${name}:`, error);
      toast.error(`Your ${name} could not be started. Check that your browser allows it.`);
    });

  const leave = async () => {
    await call.leave().catch((error) => console.error("Error leaving call:", error));
    onLeave();
  };

  return (
    <div
      role="toolbar"
      aria-label="Call controls"
      className="flex shrink-0 items-center justify-center gap-1.5 px-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:gap-3"
    >
      <SpeakingWhileMutedNotification>
        <ControlButton
          label={isMicOff ? "Turn microphone on" : "Turn microphone off"}
          className={isMicOff ? isOff : undefined}
          onClick={() => toggle(microphone, "microphone")}
        >
          {isMicOff ? <MicOffIcon className="size-5" /> : <MicIcon className="size-5" />}
        </ControlButton>
      </SpeakingWhileMutedNotification>
      <ControlButton
        label={isCameraOff ? "Turn camera on" : "Turn camera off"}
        className={isCameraOff ? isOff : undefined}
        onClick={() => toggle(camera, "camera")}
      >
        {isCameraOff ? <VideoOffIcon className="size-5" /> : <VideoIcon className="size-5" />}
      </ControlButton>

      {isPhone ? (
        <ControlButton
          label="Switch between front and back camera"
          onClick={() => camera.flip().catch((error) => console.error("Error switching camera:", error))}
          disabled={isCameraOff}
        >
          <SwitchCameraIcon className="size-5" />
        </ControlButton>
      ) : (
        <MenuToggle placement="top" ToggleButton={DevicesToggle}>
          <div className="w-72 max-w-[90vw] space-y-2 rounded-xl bg-neutral-900 p-3">
            <DeviceSelectorVideo title="Camera" />
            <DeviceSelectorAudioInput title="Microphone" />
            <DeviceSelectorAudioOutput title="Speaker" />
          </div>
        </MenuToggle>
      )}

      <Restricted requiredGrants={[OwnCapability.CREATE_REACTION]}>
        <MenuToggle placement="top" ToggleButton={ReactionsToggle}>
          <DefaultReactionsMenu reactions={defaultReactions} />
        </MenuToggle>
      </Restricted>

      {canShareScreen && (
        <Restricted requiredGrants={[OwnCapability.SCREENSHARE]}>
          <ControlButton
            label={isNotSharing ? "Share your screen" : "Stop sharing your screen"}
            className={isNotSharing ? undefined : isActive}
            onClick={() => toggle(screenShare, "screen sharing")}
            disabled={isNotSharing && isScreenShared}
          >
            <MonitorUpIcon className="size-5" />
          </ControlButton>
        </Restricted>
      )}

      <span className="hidden sm:contents">
        <Restricted requiredGrants={[OwnCapability.START_RECORD_CALL, OwnCapability.STOP_RECORD_CALL]}>
          <ControlButton
            label={isCallRecordingInProgress ? "Stop recording" : "Record the call"}
            className={isCallRecordingInProgress ? isOff : undefined}
            onClick={toggleCallRecording}
            disabled={isAwaitingResponse}
          >
            <CircleIcon className="size-5" fill={isCallRecordingInProgress ? "currentColor" : "none"} />
          </ControlButton>
        </Restricted>
      </span>

      <ControlButton label="Leave call" className={`${isOff} sm:w-20 sm:rounded-full`} onClick={leave}>
        <PhoneOffIcon className="size-5" />
      </ControlButton>
    </div>
  );
};
export default CallControls;
