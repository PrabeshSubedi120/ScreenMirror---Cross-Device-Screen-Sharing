const socket = io();
let pc;
let remoteVideo;
let localVideo;
let localStream;
let remoteStream;
let remotePeerId;
let isLaptop = false;
let screenShareStarted = false; // Flag to prevent multiple screen share prompts

function init(deviceIsLaptop) {
  console.log("Initializing client. Is laptop:", deviceIsLaptop);
  isLaptop = deviceIsLaptop;

  // Wait for DOM to be fully loaded
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () =>
      initializeApp(deviceIsLaptop)
    );
  } else {
    initializeApp(deviceIsLaptop);
  }
}

function initializeApp(deviceIsLaptop) {
  console.log("Initializing app...");

  // Try to get video elements (some pages may not have localVideo)
  localVideo = document.getElementById("localVideo");
  remoteVideo = document.getElementById("remoteVideo");

  console.log("Video elements - local:", localVideo, "remote:", remoteVideo);

  // Create remote stream
  remoteStream = new MediaStream();
  if (remoteVideo) {
    remoteVideo.srcObject = remoteStream;
  }

  // Create RTCPeerConnection
  pc = new RTCPeerConnection({
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
  });

  // Handle ICE candidates
  pc.onicecandidate = (e) => {
    if (e.candidate && remotePeerId) {
      console.log("Sending ICE candidate");
      socket.emit("signal", {
        to: remotePeerId,
        data: { type: "ice", candidate: e.candidate },
      });
    }
  };

  // Handle incoming tracks
  pc.ontrack = (e) => {
    console.log("Received remote track");
    if (remoteStream) {
      e.streams[0].getTracks().forEach((track) => {
        remoteStream.addTrack(track);
      });

      const statusElement = document.getElementById("connectionStatus");
      if (statusElement) {
        statusElement.innerHTML =
          '<i class="fas fa-check-circle"></i> Connected - receiving stream';
      }
    }
  };

  // Handle connection state
  pc.onconnectionstatechange = () => {
    console.log("Connection state:", pc.connectionState);
  };

  // Handle socket events
  socket.on("signal", async (data) => {
    console.log("Received signal:", data.data.type);
    await handleSignal(data.from, data.data);
  });

  socket.on("peers", (peers) => {
    console.log("Available peers:", peers);
    if (peers.length > 0) {
      remotePeerId = peers[0];
      console.log("Connected to peer:", remotePeerId);

      if (isLaptop && !screenShareStarted) {
        // Start screen sharing for laptop only once
        screenShareStarted = true;
        startScreenShare();
      }
    } else {
      console.log(
        "No peers available yet. Waiting for another client to connect..."
      );
      const statusElement = document.getElementById("connectionStatus");
      if (statusElement) {
        statusElement.innerHTML =
          '<i class="fas fa-info-circle"></i> Waiting for another device...';
      }
    }
  });

  // Join the network
  socket.emit("join");

  // For laptop, start screen sharing immediately (only once)
  if (isLaptop && !screenShareStarted) {
    screenShareStarted = true;
    setTimeout(() => {
      startScreenShare();
    }, 1000);
  }
}

async function startScreenShare() {
  // Prevent multiple calls
  if (!isLaptop || localStream) {
    return;
  }

  try {
    console.log("Requesting screen share access...");

    // Get screen share stream
    localStream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: false,
    });

    console.log("Screen share access granted");

    // Set local video if element exists
    if (localVideo) {
      localVideo.srcObject = localStream;
    }

    // Add tracks to peer connection
    localStream.getTracks().forEach((track) => {
      pc.addTrack(track, localStream);
    });

    // Handle screen sharing end
    localStream.getVideoTracks()[0].onended = function () {
      console.log("Screen sharing ended");
      const statusElement = document.getElementById("connectionStatus");
      if (statusElement) {
        statusElement.innerHTML =
          '<i class="fas fa-exclamation-circle"></i> Screen sharing ended';
      }
    };

    // Create and send offer
    console.log("Creating offer...");
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    socket.emit("signal", {
      to: remotePeerId,
      data: { type: "offer", sdp: offer },
    });
    console.log("Offer sent");

    const statusElement = document.getElementById("connectionStatus");
    if (statusElement) {
      statusElement.innerHTML =
        '<i class="fas fa-circle-notch fa-spin"></i> Connecting...';
    }
  } catch (error) {
    console.error("Error accessing screen share:", error);
    screenShareStarted = false; // Reset flag on error
    const statusElement = document.getElementById("connectionStatus");
    if (statusElement) {
      statusElement.innerHTML =
        '<i class="fas fa-exclamation-circle"></i> Screen share failed: ' +
        error.message;
    }
    alert(
      "Could not access screen sharing. Please select a screen/window to share when prompted."
    );
  }
}

async function handleSignal(from, data) {
  try {
    console.log("Handling signal:", data.type);

    if (data.type === "offer") {
      remotePeerId = from;
      await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));

      // For phone, get camera stream (if needed)
      if (!isLaptop) {
        // Phone doesn't need to send video, but WebRTC requires at least one track
        // We'll create a minimal stream
        const canvas = document.createElement("canvas");
        canvas.width = 1;
        canvas.height = 1;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "black";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        localStream = canvas.captureStream(0);

        if (localVideo) {
          localVideo.srcObject = localStream;
        }

        localStream.getTracks().forEach((track) => {
          pc.addTrack(track, localStream);
        });
      }

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      socket.emit("signal", {
        to: from,
        data: { type: "answer", sdp: answer },
      });
      console.log("Answer sent");
    } else if (data.type === "answer") {
      await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
    } else if (data.type === "ice") {
      await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
    }
  } catch (error) {
    console.error("Error handling signal:", error);
  }
}

// Handle socket connection
socket.on("connect", () => {
  console.log("Connected to server with ID:", socket.id);
});
