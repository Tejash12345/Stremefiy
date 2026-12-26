import { useEffect, useState } from "react";
import { createSoundDetector, useCallStateHooks, VideoPreview } from "@stream-io/video-react-sdk";
import { CameraOffIcon, MicIcon, MicOffIcon, VideoIcon, VideoOffIcon } from "lucide-react";
import Avatar from "./Avatar";

const MicLevel = ({ stream }) => {
  const [level, setLevel] = useState(0);

  useEffect(() => {
    if (!stream) return;
    const stop = createSoundDetector(stream, ({ audioLevel }) => setLevel(audioLevel), {
      detectionFrequencyInMs: 100,
      destroyStreamOnStop: false,
    });
    return () => {
      setLevel(0);
      stop();
    };
  }, [stream]);

  return (
    <div className="flex items-center gap-2 text-sm text-base-content/80">
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-base-content/15" aria-hidden="true">
        <span
          className="block h-full origin-left rounded-full bg-success transition-transform duration-100"
          style={{ transform: `scaleX(${level / 100})` }}
        />
      </span>
      {stream ? "Say something to test it" : "Microphone is off"}
    </div>
  );
};

const DeviceSelect = ({ label, devices, isStarting, manager, selectedDevice, onError }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-medium">{label}</span>
    <select
      className="select select-bordered w-full"
      value={selectedDevice || devices[0]?.deviceId || ""}
      onChange={(e) => manager.select(e.target.value).catch(onError)}
      disabled={devices.length === 0}
    >
      {devices.length === 0 && <option value="">{isStarting ? "Starting..." : "Not found"}</option>}
      {devices.map((device, index) => (
        <option key={device.deviceId} value={device.deviceId}>
          {device.label || `${label} ${index + 1}`}
        </option>
      ))}
    </select>
  </label>
);

const ToggleButton = ({ isOn, onToggle, OnIcon, OffIcon, label }) => {
  const Icon = isOn ? OnIcon : OffIcon;
  return (
    <button
      type="button"
      className={`btn btn-circle border-0 ${isOn ? "bg-black/60 text-white hover:bg-black/80" : "btn-error"}`}
      onClick={onToggle}
      aria-label={`Turn ${label} ${isOn ? "off" : "on"}`}
    >
      <Icon className="size-5" />
    </button>
  );
};

const CallLobby = ({ call, user, title, joinLabel, isJoining, error, onJoin }) => {
  const { useCameraState, useMicrophoneState } = useCallStateHooks();
  const camera = useCameraState();
  const microphone = useMicrophoneState();
  const [deviceError, setDeviceError] = useState(null);
  const [isStarting, setIsStarting] = useState(true); // also while the browser asks for permission

  const handleDeviceError = (error) => {
    console.error("Camera or microphone error:", error);
    setDeviceError(
      error.name === "NotAllowedError"
        ? "Your browser blocks the camera or microphone. Allow them in the address bar, or join without them."
        : "The camera or microphone could not be started. Another app may be using it."
    );
  };

  useEffect(() => {
    Promise.all([
      call.camera.enable().catch(handleDeviceError),
      call.microphone.enable().catch(handleDeviceError),
    ]).then(() => setIsStarting(false));
  }, [call]);

  const toggle = (device) => {
    setDeviceError(null);
    device.toggle().catch(handleDeviceError);
  };

  const PreviewNote = ({ children }) => (
    <span className="flex flex-col items-center gap-2 pb-14 text-sm text-white">
      {isStarting ? (
        <>
          <span className="loading loading-spinner loading-md" aria-hidden="true" />
          Starting your camera...
        </>
      ) : (
        children
      )}
    </span>
  );

  const CameraOff = () => (
    <PreviewNote>
      <Avatar src={user.profilePic} name={user.fullName} size="lg" />
      Your camera is off
    </PreviewNote>
  );

  const NoCamera = () => (
    <PreviewNote>
      <CameraOffIcon className="size-10" aria-hidden="true" />
      No camera found
    </PreviewNote>
  );

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-center lg:gap-10">
      <div className="call-preview relative aspect-[4/3] max-h-[45dvh] w-full overflow-hidden rounded-2xl bg-neutral-900 sm:aspect-video lg:max-h-none">
        <VideoPreview DisabledVideoPreview={CameraOff} NoCameraPreview={NoCamera} />
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-3">
          <ToggleButton
            isOn={!microphone.optimisticIsMute}
            onToggle={() => toggle(microphone.microphone)}
            OnIcon={MicIcon}
            OffIcon={MicOffIcon}
            label="microphone"
          />
          <ToggleButton
            isOn={!camera.optimisticIsMute}
            onToggle={() => toggle(camera.camera)}
            OnIcon={VideoIcon}
            OffIcon={VideoOffIcon}
            label="camera"
          />
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1 text-base-content/80">Check your camera and microphone first.</p>
        </div>

        {(error || deviceError) && (
          <p role="alert" className="rounded-lg border border-error bg-error/10 px-4 py-3 text-sm">
            {error || deviceError}
          </p>
        )}

        <DeviceSelect
          label="Microphone"
          devices={microphone.devices}
          isStarting={isStarting}
          manager={microphone.microphone}
          selectedDevice={microphone.selectedDevice}
          onError={handleDeviceError}
        />
        <MicLevel stream={microphone.isMute ? null : microphone.mediaStream} />
        <DeviceSelect
          label="Camera"
          devices={camera.devices}
          isStarting={isStarting}
          manager={camera.camera}
          selectedDevice={camera.selectedDevice}
          onError={handleDeviceError}
        />

        <button type="button" className="btn btn-primary w-full" onClick={onJoin} disabled={isJoining}>
          {isJoining ? (
            <>
              <span className="loading loading-spinner loading-sm" aria-hidden="true" />
              Connecting...
            </>
          ) : (
            joinLabel
          )}
        </button>
      </div>
    </div>
  );
};
export default CallLobby;
